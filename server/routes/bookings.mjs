import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.mjs';

const router = Router();

const UNAVAILABLE_EQUIPMENT_STATUSES = new Set([
  'Booked',
  'In Use',
  'Under Maintenance',
  'Unavailable',
  'Maintenance',
]);

router.post('/check-availability', optionalAuth, async (req, res) => {
  const { equipmentId, bookingDate } = req.body || {};
  if (!equipmentId || !bookingDate) {
    return res.status(400).json({ error: 'equipmentId and bookingDate are required.' });
  }

  const [{ data: eq, error: eqErr }, { data: slot }, { data: overlapping }] = await Promise.all([
    req.supabase
      .from('equipment')
      .select('id, name, status, maintenance_status, approval_status, price_per_hour, owner_id, owner')
      .eq('id', equipmentId)
      .maybeSingle(),
    req.supabase
      .from('equipment_availability')
      .select('availability_status, reason')
      .eq('equipment_id', equipmentId)
      .eq('slot_date', bookingDate)
      .maybeSingle(),
    req.supabase
      .from('bookings')
      .select('id, status')
      .eq('equipment_id', equipmentId)
      .eq('booking_date', bookingDate)
      .not('status', 'in', '("Cancelled","Completed")'),
  ]);

  if (eqErr || !eq) {
    return res.status(404).json({ available: false, reason: 'Equipment not found.' });
  }

  if (eq.approval_status !== 'approved') {
    return res.json({ available: false, reason: 'Equipment is awaiting admin approval.' });
  }

  if (UNAVAILABLE_EQUIPMENT_STATUSES.has(eq.status) || eq.maintenance_status === 'Under Maintenance') {
    return res.json({ available: false, reason: `Equipment is currently "${eq.status}".` });
  }

  if (slot && slot.availability_status !== 'available') {
    return res.json({
      available: false,
      reason: `Calendar slot on ${bookingDate} is marked "${slot.availability_status}"${slot.reason ? `: ${slot.reason}` : ''}.`,
    });
  }

  if (overlapping && overlapping.length > 0) {
    return res.json({
      available: false,
      reason: `Already reserved on ${bookingDate} (Booking #${overlapping[0].id}).`,
    });
  }

  return res.json({ available: true, equipment: eq });
});

router.post('/', requireAuth, async (req, res) => {
  const {
    equipmentId,
    bookingDate,
    startTime = '08:00 AM',
    durationHours = 4,
    deliveryLocation = '',
    requestId = null,
    farmSizeAcres = null,
  } = req.body || {};

  if (!equipmentId || !bookingDate) {
    return res.status(400).json({ error: 'equipmentId and bookingDate are required.' });
  }

  const [{ data: eq, error: eqErr }, { data: settings }] = await Promise.all([
    req.supabase
      .from('equipment')
      .select('*')
      .eq('id', equipmentId)
      .maybeSingle(),
    req.supabase.from('platform_settings').select('commission_pct').eq('id', 1).maybeSingle(),
  ]);

  if (eqErr || !eq) {
    return res.status(404).json({ error: 'Equipment not found.' });
  }

  if (UNAVAILABLE_EQUIPMENT_STATUSES.has(eq.status) || eq.maintenance_status === 'Under Maintenance') {
    return res.status(409).json({ error: `Equipment "${eq.name}" is currently "${eq.status}".` });
  }

  const hours = Math.max(1, Number(durationHours || 4));
  const rate = Number(eq.price_per_hour || 850);
  const totalPrice = hours * rate;
  const commissionPct = Number(settings?.commission_pct ?? 10);
  const commission = Math.round((totalPrice * commissionPct) / 100);
  const ownerEarnings = Math.max(0, totalPrice - commission);

  const bookingId = `bk-${Date.now()}`;
  const farmerName = req.userProfile?.full_name || req.user.email || 'Farmer';

  const { data: booking, error: insertErr } = await req.supabase
    .from('bookings')
    .insert({
      id: bookingId,
      farmer_id: req.user.id,
      owner_id: eq.owner_id,
      equipment_id: eq.id,
      request_id: requestId,
      farmer_name: farmerName,
      owner_name: eq.owner,
      farmer_location: req.userProfile?.location || deliveryLocation,
      farm_size_acres: farmSizeAcres,
      equipment_name: eq.name,
      image: eq.image || '',
      booking_date: bookingDate,
      date_label: `${bookingDate} · ${startTime} (${hours} hrs)`,
      start_time: startTime,
      duration_hours: hours,
      delivery_location: deliveryLocation || req.userProfile?.location || '',
      hourly_rate: rate,
      total_price: totalPrice,
      platform_commission: commission,
      owner_earnings: ownerEarnings,
      status: 'Pending Approval',
    })
    .select('*')
    .single();

  if (insertErr) {
    return res.status(400).json({ error: insertErr.message });
  }

  // Reserve calendar slot if owner_id is present
  if (eq.owner_id) {
    void req.supabase.from('equipment_availability').upsert(
      {
        equipment_id: eq.id,
        owner_id: eq.owner_id,
        slot_date: bookingDate,
        availability_status: 'booked',
        booking_id: bookingId,
        reason: `Booked by ${farmerName}`,
      },
      { onConflict: 'equipment_id,slot_date' }
    );
  }

  void req.supabase.from('activity_logs').insert({
    actor_id: req.user.id,
    actor_role: req.userProfile?.role || 'farmer',
    actor_name: farmerName,
    action: 'BOOKING_CREATED',
    entity_type: 'bookings',
    entity_id: bookingId,
    details: { equipmentId: eq.id, bookingDate, totalPrice },
  });

  return res.status(201).json({ booking });
});

router.patch('/:id/status', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { status, dispatchStatus, ownerNotes, cancellationReason } = req.body || {};

  if (!status) {
    return res.status(400).json({ error: 'status is required.' });
  }

  const updatePayload = { status };
  if (dispatchStatus) updatePayload.dispatch_status = dispatchStatus;
  if (ownerNotes !== undefined) updatePayload.owner_notes = ownerNotes;
  if (status === 'Cancelled') {
    updatePayload.cancellation_reason = cancellationReason || 'Cancelled by user';
    updatePayload.cancelled_by = req.user.id;
  }

  const { data: updated, error } = await req.supabase
    .from('bookings')
    .update(updatePayload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  // Free calendar slot if cancelled
  if (status === 'Cancelled' && updated.equipment_id && updated.booking_date) {
    void req.supabase
      .from('equipment_availability')
      .update({ availability_status: 'available', booking_id: null, reason: 'Cancelled' })
      .eq('equipment_id', updated.equipment_id)
      .eq('booking_id', updated.id);
  }

  void req.supabase.from('activity_logs').insert({
    actor_id: req.user.id,
    actor_role: req.userProfile?.role || 'farmer',
    actor_name: req.userProfile?.full_name || '',
    action: 'BOOKING_STATUS_UPDATED',
    entity_type: 'bookings',
    entity_id: id,
    details: { status, dispatchStatus },
  });

  return res.json({ booking: updated });
});

export const healingRouter = Router();

// Autonomous Conflict Detection & Schedule Healing
healingRouter.post('/detect-conflicts', requireAuth, async (req, res) => {
  const [{ data: bookingsList }, { data: eqList }, { data: disputes }] = await Promise.all([
    req.supabase.from('bookings').select('*').not('status', 'in', '("Cancelled","Completed")'),
    req.supabase.from('equipment').select('*').eq('approval_status', 'approved'),
    req.supabase.from('booking_disputes').select('*').in('status', ['Open', 'Under Review']),
  ]);

  const activeBookings = bookingsList || [];
  const allEquipment = eqList || [];
  const detected = [];

  // 1. Detect equipment-date overlaps
  const bySlot = new Map();
  for (const bk of activeBookings) {
    if (!bk.equipment_id || !bk.booking_date) continue;
    const key = `${bk.equipment_id}::${bk.booking_date}`;
    const arr = bySlot.get(key) || [];
    arr.push(bk);
    bySlot.set(key, arr);
  }

  for (const [, group] of bySlot.entries()) {
    if (group.length > 1) {
      const first = group[0];
      const second = group[1];
      const targetEq = allEquipment.find((e) => e.id === first.equipment_id);
      const standby = allEquipment.find(
        (e) =>
          e.id !== first.equipment_id &&
          e.category === targetEq?.category &&
          e.status === 'Available'
      );

      detected.push({
        type: 'Schedule Overlap',
        bookingId: second.id,
        equipmentName: first.equipment_name,
        date: first.booking_date,
        farmers: [first.farmer_name, second.farmer_name],
        standbyOption: standby
          ? { id: standby.id, name: standby.name, distanceKm: standby.distance_km }
          : null,
      });
    }
  }

  // 2. Detect active bookings on Under Maintenance machines
  for (const bk of activeBookings) {
    const eq = allEquipment.find((e) => e.id === bk.equipment_id);
    if (eq && (eq.status === 'Under Maintenance' || eq.status === 'Maintenance')) {
      const standby = allEquipment.find(
        (e) => e.id !== eq.id && e.category === eq.category && e.status === 'Available'
      );
      detected.push({
        type: 'Maintenance Disruption',
        bookingId: bk.id,
        equipmentName: bk.equipment_name,
        date: bk.booking_date || bk.date_label,
        farmers: [bk.farmer_name],
        standbyOption: standby
          ? { id: standby.id, name: standby.name, distanceKm: standby.distance_km }
          : null,
      });
    }
  }

  return res.json({
    detectedOverlaps: detected,
    openDisputes: disputes || [],
    transitBufferMinutes: 60,
  });
});

healingRouter.post('/auto-heal', requireAuth, async (req, res) => {
  const { bookingId, standbyEquipmentId } = req.body || {};
  if (!bookingId || !standbyEquipmentId) {
    return res.status(400).json({ error: 'bookingId and standbyEquipmentId are required.' });
  }

  const [{ data: standby, error: eqErr }, { data: bk, error: bkErr }] = await Promise.all([
    req.supabase.from('equipment').select('*').eq('id', standbyEquipmentId).maybeSingle(),
    req.supabase.from('bookings').select('*').eq('id', bookingId).maybeSingle(),
  ]);

  if (eqErr || !standby) return res.status(404).json({ error: 'Standby equipment not found.' });
  if (bkErr || !bk) return res.status(404).json({ error: 'Booking not found.' });

  const { data: updated, error: updErr } = await req.supabase
    .from('bookings')
    .update({
      equipment_id: standby.id,
      equipment_name: standby.name,
      owner_id: standby.owner_id,
      owner_name: standby.owner,
      status: 'Confirmed',
      owner_notes: `Auto-healed via standby reallocation (+60 min transit buffer) to ${standby.name}.`,
    })
    .eq('id', bookingId)
    .select('*')
    .single();

  if (updErr) return res.status(400).json({ error: updErr.message });

  if (bk.farmer_id) {
    void req.supabase.rpc('send_notification', {
      p_user_id: bk.farmer_id,
      p_target_role: 'farmer',
      p_title: 'Schedule Auto-Healed',
      p_message: `Standby equipment ${standby.name} assigned to your booking #${bookingId} with a 60-min transit buffer.`,
      p_category: 'booking',
      p_related_id: bookingId,
    });
  }

  void req.supabase.from('activity_logs').insert({
    actor_id: req.user.id,
    actor_role: req.userProfile?.role || 'admin',
    actor_name: req.userProfile?.full_name || '',
    action: 'AUTONOMOUS_SCHEDULE_HEAL',
    entity_type: 'bookings',
    entity_id: bookingId,
    details: { standbyEquipmentId, standbyName: standby.name },
  });

  return res.json({
    healed: true,
    transitBufferMinutes: 60,
    booking: updated,
  });
});

export default router;
