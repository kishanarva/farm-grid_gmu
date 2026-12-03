import { Router } from 'express';
import { requireAuth } from '../middleware/auth.mjs';

const router = Router();

router.post('/checkout', requireAuth, async (req, res) => {
  const { bookingId, paymentMethod = 'UPI' } = req.body || {};
  if (!bookingId) {
    return res.status(400).json({ error: 'bookingId is required.' });
  }

  const [{ data: booking, error: bkErr }, { data: settings }] = await Promise.all([
    req.supabase.from('bookings').select('*').eq('id', bookingId).maybeSingle(),
    req.supabase.from('platform_settings').select('commission_pct').eq('id', 1).maybeSingle(),
  ]);

  if (bkErr || !booking) {
    return res.status(404).json({ error: 'Booking not found.' });
  }

  const bookingAmount = Number(booking.total_price || booking.hourly_rate * booking.duration_hours || 3400);
  const commissionPct = Number(settings?.commission_pct ?? 10);
  const platformCommission = Number(((bookingAmount * commissionPct) / 100).toFixed(2));
  const ownerNetAmount = Number(Math.max(0, bookingAmount - platformCommission).toFixed(2));

  const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;
  const transactionId = `TXN-FG-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

  const { data: payment, error: payErr } = await req.supabase
    .from('payments')
    .insert({
      booking_id: booking.id,
      farmer_id: req.user.id,
      owner_id: booking.owner_id,
      equipment_id: booking.equipment_id,
      invoice_number: invoiceNumber,
      transaction_id: transactionId,
      payment_method: paymentMethod,
      booking_amount: bookingAmount,
      platform_commission_pct: commissionPct,
      platform_commission: platformCommission,
      owner_net_amount: ownerNetAmount,
      total_amount: bookingAmount,
      payment_status: 'Completed',
      payout_status: 'Pending',
      paid_at: new Date().toISOString(),
    })
    .select('*')
    .single();

  if (payErr) {
    return res.status(400).json({ error: payErr.message });
  }

  void req.supabase.from('activity_logs').insert({
    actor_id: req.user.id,
    actor_role: req.userProfile?.role || 'farmer',
    actor_name: req.userProfile?.full_name || booking.farmer_name,
    action: 'PAYMENT_COMPLETED',
    entity_type: 'payments',
    entity_id: payment.id,
    details: { bookingId: booking.id, invoiceNumber, transactionId, totalAmount: bookingAmount },
  });

  return res.status(201).json({ payment });
});

router.post('/:id/refund', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { reason = 'Requested by user', approve = false } = req.body || {};

  const isAdmin = req.userProfile?.role === 'admin';
  const nextStatus = approve && isAdmin ? 'Refunded' : 'Refund Requested';

  const { data: payment, error } = await req.supabase
    .from('payments')
    .update({
      payment_status: nextStatus,
      refund_reason: reason,
      ...(approve && isAdmin ? { payout_status: 'Settled' } : {}),
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  return res.json({ payment });
});

router.get('/:id/receipt', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { data: payment, error } = await req.supabase
    .from('payments')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error || !payment) {
    return res.status(404).json({ error: 'Payment receipt not found.' });
  }

  const { data: booking } = await req.supabase
    .from('bookings')
    .select('equipment_name, farmer_name, owner_name, date_label, duration_hours')
    .eq('id', payment.booking_id)
    .maybeSingle();

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Receipt ${payment.invoice_number}</title></head>
<body style="font-family:Arial,sans-serif;max-width:640px;margin:32px auto;padding:24px;border:1px solid #e5eae5;border-radius:12px;">
  <h1 style="color:#075C35;margin:0 0 8px;">FarmGrid Payment Receipt</h1>
  <p style="color:#718078;margin:0 0 20px;">Invoice: <strong>${payment.invoice_number}</strong> · Transaction ID: <strong>${payment.transaction_id || '—'}</strong></p>
  <table style="width:100%;border-collapse:collapse;font-size:14px;">
    <tr><td style="padding:8px 0;border-bottom:1px solid #eee;">Farmer</td><td style="text-align:right;border-bottom:1px solid #eee;"><strong>${booking?.farmer_name || 'Farmer'}</strong></td></tr>
    <tr><td style="padding:8px 0;border-bottom:1px solid #eee;">Equipment</td><td style="text-align:right;border-bottom:1px solid #eee;">${booking?.equipment_name || payment.equipment_id || 'Machinery'}</td></tr>
    <tr><td style="padding:8px 0;border-bottom:1px solid #eee;">Slot &amp; Duration</td><td style="text-align:right;border-bottom:1px solid #eee;">${booking?.date_label || '—'}</td></tr>
    <tr><td style="padding:8px 0;border-bottom:1px solid #eee;">Payment Method</td><td style="text-align:right;border-bottom:1px solid #eee;">${payment.payment_method}</td></tr>
    <tr><td style="padding:8px 0;border-bottom:1px solid #eee;">Status</td><td style="text-align:right;border-bottom:1px solid #eee;"><strong>${payment.payment_status}</strong></td></tr>
    <tr><td style="padding:12px 0;font-size:16px;"><strong>Total Paid</strong></td><td style="text-align:right;font-size:18px;color:#075C35;"><strong>₹${Number(payment.total_amount).toLocaleString('en-IN')}</strong></td></tr>
  </table>
  <p style="margin-top:24px;font-size:12px;color:#718078;">Generated on ${new Date(payment.paid_at || payment.created_at).toLocaleString('en-IN')} via FarmGrid.</p>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="FarmGrid-Receipt-${payment.invoice_number}.html"`
  );
  return res.send(html);
});

export default router;

