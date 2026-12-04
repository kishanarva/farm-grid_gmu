import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EquipmentItem } from '../data/mockData';
import { ProfileEditModal } from '../components/ProfileEditModal';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import { supabase } from '../lib/supabase';
import { RoleProfile, saveRoleProfile, setEquipmentStatus } from '../utils/session';
import { compressImageFile } from '../utils/imageOptimize';

type OwnerTab = 'fleet' | 'register' | 'revenue' | 'history' | 'reviews' | 'status';

type VehicleAvailabilityStatus =
  | 'Available'
  | 'Booked'
  | 'In Use'
  | 'Under Maintenance'
  | 'Unavailable';

const VEHICLE_STATUS_OPTIONS: VehicleAvailabilityStatus[] = [
  'Available',
  'Booked',
  'In Use',
  'Under Maintenance',
  'Unavailable',
];

const OWNER_TABS: { id: OwnerTab; icon: string; key: string }[] = [
  { id: 'fleet', icon: 'dashboard', key: 'ownerFleetDashboard' },
  { id: 'register', icon: 'add_circle', key: 'ownerRegisterMachinery' },
  { id: 'revenue', icon: 'payments', key: 'ownerTotalRevenue' },
  { id: 'history', icon: 'history', key: 'ownerUsedHistory' },
  { id: 'reviews', icon: 'star', key: 'ownerReviews' },
  { id: 'status', icon: 'local_shipping', key: 'ownerVehicleStatus' },
];

interface OwnerProfileRow {
  id: string;
  role: string;
  full_name: string;
  age: number | null;
  phone: string;
  email: string;
  avatar_url: string;
  location: string;
  business_name: string;
  service_radius_km: number;
  verification_status: 'pending' | 'verified' | 'rejected' | 'suspended';
  account_status: string;
}

interface OwnerEquipmentRow {
  id: string;
  owner_id: string | null;
  name: string;
  category: string;
  category_label: string;
  brand: string;
  model: string;
  manufacturing_year: number | null;
  registration_no: string;
  specs: string;
  horsepower: string;
  fuel_or_drive: string;
  price_per_hour: number;
  daily_rate: number;
  security_deposit: number;
  operator_included: boolean;
  owner: string;
  owner_village: string;
  service_radius_km: number;
  status: string;
  maintenance_status: string;
  condition_status: string;
  approval_status: string;
  image: string;
  images: string[];
  description: string;
  features: string[];
  rating: number;
  reviews: number;
  created_at: string;
}

interface OwnerBookingRow {
  id: string;
  farmer_id: string | null;
  owner_id: string | null;
  equipment_id: string | null;
  farmer_name: string;
  farmer_location: string;
  equipment_name: string;
  booking_date: string | null;
  date_label: string;
  start_time: string;
  duration_hours: number;
  total_price: number;
  platform_commission: number;
  owner_earnings: number;
  status: string;
  created_at: string;
}

interface OwnerPaymentRow {
  id: string;
  booking_id: string;
  equipment_id: string | null;
  invoice_number: string;
  transaction_id: string | null;
  payment_method: string;
  booking_amount: number;
  platform_commission_pct: number;
  platform_commission: number;
  owner_net_amount: number;
  total_amount: number;
  payment_status: 'Pending' | 'Completed' | 'Failed' | 'Refund Requested' | 'Refunded';
  payout_status: 'Pending' | 'Processing' | 'Settled';
  paid_at: string | null;
  created_at: string;
}

interface OwnerReviewRow {
  id: string;
  booking_id: string | null;
  equipment_id: string;
  farmer_id: string;
  farmer_name: string;
  rating: number;
  comment: string;
  owner_reply: string;
  created_at: string;
}

function statusBadgeStyle(status: string): string {
  switch (status) {
    case 'Available':
    case 'Completed':
    case 'Paid':
    case 'Settled':
    case 'verified':
    case 'approved':
      return 'bg-[#E9F5EA] text-[#075C35]';
    case 'Booked':
    case 'Confirmed':
    case 'Processing':
      return 'bg-[#EFF6FF] text-[#1D4ED8]';
    case 'In Use':
    case 'Dispatched':
    case 'In Progress':
      return 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]';
    case 'Pending':
    case 'Pending Approval':
    case 'Payment Pending':
    case 'pending':
      return 'bg-[#FFFBEB] text-[#B45309]';
    case 'Under Maintenance':
    case 'Maintenance':
    case 'Unavailable':
    case 'Cancelled':
    case 'Failed':
    case 'rejected':
    case 'suspended':
      return 'bg-[#FEF2F2] text-[#B91C1C]';
    default:
      return 'bg-[#F3F4F6] text-[#374151]';
  }
}

export const OwnerDashboardPage: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<OwnerTab>('fleet');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  // Auth & live Supabase state
  const [authLoading, setAuthLoading] = useState(true);
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [ownerProfile, setOwnerProfile] = useState<OwnerProfileRow | null>(null);
  const [equipment, setEquipment] = useState<OwnerEquipmentRow[]>([]);
  const [bookings, setBookings] = useState<OwnerBookingRow[]>([]);
  const [payments, setPayments] = useState<OwnerPaymentRow[]>([]);
  const [reviews, setReviews] = useState<OwnerReviewRow[]>([]);
  const [dataError, setDataError] = useState('');

  // Filters & interactive states
  const [historyFilter, setHistoryFilter] = useState<'All' | 'Completed' | 'Active' | 'Cancelled'>('All');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [savingReplyId, setSavingReplyId] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState('');

  // Register Machinery form state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Tractor');
  const [newBrand, setNewBrand] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newYear, setNewYear] = useState('2024');
  const [newRegNo, setNewRegNo] = useState('');
  const [newHp, setNewHp] = useState('55 HP');
  const [newFuel, setNewFuel] = useState('Diesel');
  const [newRate, setNewRate] = useState(900);
  const [newDailyRate, setNewDailyRate] = useState(6300);
  const [newDeposit, setNewDeposit] = useState(2000);
  const [newOperator, setNewOperator] = useState('Yes');
  const [newLocation, setNewLocation] = useState('');
  const [newRadius, setNewRadius] = useState(25);
  const [newCondition, setNewCondition] = useState<'Excellent' | 'Good' | 'Fair' | 'Needs Service'>('Good');
  const [newDescription, setNewDescription] = useState('');
  const [newImages, setNewImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [submittingMachine, setSubmittingMachine] = useState(false);
  const [registerMsg, setRegisterMsg] = useState('');
  const [registerError, setRegisterError] = useState('');

  const fetchOwnerData = useCallback(async (uid: string) => {
    setDataError('');
    const [profRes, eqRes, bkRes, payRes, revRes] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('id', uid).maybeSingle(),
      supabase
        .from('equipment')
        .select('*')
        .eq('owner_id', uid)
        .order('created_at', { ascending: false }),
      supabase
        .from('bookings')
        .select('*')
        .eq('owner_id', uid)
        .order('created_at', { ascending: false }),
      supabase
        .from('payments')
        .select('*')
        .eq('owner_id', uid)
        .order('created_at', { ascending: false }),
      supabase
        .from('reviews')
        .select('*')
        .eq('owner_id', uid)
        .order('created_at', { ascending: false }),
    ]);

    if (profRes.error) {
      setDataError(profRes.error.message);
    } else if (profRes.data) {
      const prof = profRes.data as OwnerProfileRow;
      if (prof.role && prof.role !== 'owner') {
        navigate(prof.role === 'admin' ? '/admin-dashboard' : '/farmer-dashboard', {
          replace: true,
        });
        return;
      }
      setOwnerProfile(prof);
      setNewLocation((prev) => prev || prof.location || '');
      saveRoleProfile('owner', {
        name: prof.full_name || 'Equipment Owner',
        age: prof.age ?? 35,
        phone: prof.phone || '',
        email: prof.email || '',
        location: prof.location || '',
        extra: prof.business_name || '',
        avatar: prof.avatar_url || '',
      });
    }

    if (eqRes.data) {
      setEquipment(
        (eqRes.data as OwnerEquipmentRow[]).map((item) => ({
          ...item,
          images: Array.isArray(item.images) ? item.images : item.image ? [item.image] : [],
          features: Array.isArray(item.features) ? item.features : [],
        }))
      );
    }
    if (bkRes.data) setBookings(bkRes.data as OwnerBookingRow[]);
    if (payRes.data) setPayments(payRes.data as OwnerPaymentRow[]);
    if (revRes.data) setReviews(revRes.data as OwnerReviewRow[]);
  }, [navigate]);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      setAuthLoading(true);
      const { data } = await supabase.auth.getUser();
      if (!mounted) return;
      if (data.user) {
        const metaRole = String(data.user.user_metadata?.role || '').trim().toLowerCase();
        if (metaRole && metaRole !== 'owner') {
          navigate(metaRole === 'admin' ? '/admin-dashboard' : '/farmer-dashboard', {
            replace: true,
          });
          return;
        }
        setOwnerId(data.user.id);
        await fetchOwnerData(data.user.id);
      } else {
        setOwnerId(null);
      }
      if (mounted) setAuthLoading(false);
    };

    void init();

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        setOwnerId(session.user.id);
        void fetchOwnerData(session.user.id);
      } else {
        setOwnerId(null);
        setOwnerProfile(null);
        setEquipment([]);
        setBookings([]);
        setPayments([]);
        setReviews([]);
      }
    });

    return () => {
      mounted = false;
      authSub.subscription.unsubscribe();
    };
  }, [fetchOwnerData]);

  // Real-time synchronization for owner's tables
  useEffect(() => {
    if (!ownerId) return;

    const channel = supabase
      .channel(`owner-portal-${ownerId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'equipment', filter: `owner_id=eq.${ownerId}` },
        () => void fetchOwnerData(ownerId)
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings', filter: `owner_id=eq.${ownerId}` },
        () => void fetchOwnerData(ownerId)
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'payments', filter: `owner_id=eq.${ownerId}` },
        () => void fetchOwnerData(ownerId)
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reviews', filter: `owner_id=eq.${ownerId}` },
        () => void fetchOwnerData(ownerId)
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_profiles', filter: `id=eq.${ownerId}` },
        () => void fetchOwnerData(ownerId)
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [ownerId, fetchOwnerData]);

  // Computed Revenue & Analytics from Supabase Payments + Bookings
  const revenueMetrics = useMemo(() => {
    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();

    const completedPaymentsList = payments.filter((p) => p.payment_status === 'Completed');
    const pendingPaymentsList = payments.filter((p) => p.payment_status === 'Pending');

    const totalRevenue = completedPaymentsList.reduce(
      (sum, p) => sum + Number(p.booking_amount || p.total_amount || 0),
      0
    );
    const monthlyRevenue = completedPaymentsList
      .filter((p) => {
        const d = new Date(p.paid_at || p.created_at);
        return d.getMonth() === curMonth && d.getFullYear() === curYear;
      })
      .reduce((sum, p) => sum + Number(p.booking_amount || p.total_amount || 0), 0);

    const pendingAmount = pendingPaymentsList.reduce(
      (sum, p) => sum + Number(p.booking_amount || p.total_amount || 0),
      0
    );
    const totalCommission = completedPaymentsList.reduce(
      (sum, p) => sum + Number(p.platform_commission || 0),
      0
    );
    const netEarnings = completedPaymentsList.reduce(
      (sum, p) =>
        sum +
        Number(
          p.owner_net_amount ||
            Number(p.booking_amount || p.total_amount || 0) - Number(p.platform_commission || 0)
        ),
      0
    );

    return {
      totalRevenue,
      monthlyRevenue,
      completedAmount: totalRevenue,
      completedCount: completedPaymentsList.length,
      pendingAmount,
      pendingCount: pendingPaymentsList.length,
      totalCommission,
      netEarnings,
    };
  }, [payments]);

  // Map equipment_id -> equipment details for fast lookups across tabs
  const equipmentById = useMemo(() => {
    const map = new Map<string, OwnerEquipmentRow>();
    for (const eq of equipment) map.set(eq.id, eq);
    return map;
  }, [equipment]);

  // Map booking_id -> payment status for Vehicle Used History
  const paymentByBookingId = useMemo(() => {
    const map = new Map<string, OwnerPaymentRow>();
    for (const p of payments) map.set(p.booking_id, p);
    return map;
  }, [payments]);

  // Booking-wise earnings aggregation
  const bookingWiseEarnings = useMemo(() => {
    return bookings.map((bk) => {
      const pay = paymentByBookingId.get(bk.id);
      const gross = pay ? Number(pay.booking_amount || pay.total_amount) : Number(bk.total_price || 0);
      const commission = pay ? Number(pay.platform_commission) : Number(bk.platform_commission || 0);
      const net = pay
        ? Number(pay.owner_net_amount || gross - commission)
        : Number(bk.owner_earnings || Math.max(0, gross - commission));
      return {
        bookingId: bk.id,
        equipmentName: bk.equipment_name,
        farmerName: bk.farmer_name,
        date: bk.booking_date || bk.date_label,
        gross,
        commission,
        net,
        paymentStatus: pay?.payment_status || (bk.status === 'Completed' ? 'Completed' : 'Pending'),
        bookingStatus: bk.status,
      };
    });
  }, [bookings, paymentByBookingId]);

  // Filter Vehicle Used History
  const filteredHistory = useMemo(() => {
    return bookings.filter((bk) => {
      if (historyFilter === 'Completed') return bk.status === 'Completed';
      if (historyFilter === 'Cancelled') return bk.status === 'Cancelled';
      if (historyFilter === 'Active') {
        return ['Confirmed', 'Dispatched', 'In Progress', 'Approved', 'Pending Approval'].includes(
          bk.status
        );
      }
      return true;
    });
  }, [bookings, historyFilter]);

  // Completed booking IDs set (only completed bookings qualify for verified reviews)
  const completedBookingIds = useMemo(() => {
    return new Set(bookings.filter((b) => b.status === 'Completed').map((b) => b.id));
  }, [bookings]);

  const qualifiedReviews = useMemo(() => {
    return reviews.filter((r) => !r.booking_id || completedBookingIds.has(r.booking_id));
  }, [reviews, completedBookingIds]);

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !ownerId) return;
    setUploadingImages(true);
    setRegisterError('');

    const uploadedUrls: string[] = [];
    for (const file of Array.from(files)) {
      let uploadBody: Blob | File = file;
      let fallbackDataUrl = '';
      try {
        const compressed = await compressImageFile(file, 960, 0.8);
        uploadBody = compressed.blob;
        fallbackDataUrl = compressed.dataUrl;
      } catch {
        uploadBody = file;
      }

      const filePath = `${ownerId}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
      const { error: uploadErr } = await supabase.storage
        .from('farmgrid-media')
        .upload(filePath, uploadBody, { upsert: true, contentType: 'image/jpeg' });

      if (!uploadErr) {
        const { data: pub } = supabase.storage.from('farmgrid-media').getPublicUrl(filePath);
        if (pub?.publicUrl) {
          uploadedUrls.push(pub.publicUrl);
          continue;
        }
      }

      if (fallbackDataUrl) {
        uploadedUrls.push(fallbackDataUrl);
      } else {
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
          reader.readAsDataURL(file);
        });
        if (dataUrl) uploadedUrls.push(dataUrl);
      }
    }

    setNewImages((prev) => [...prev, ...uploadedUrls]);
    setUploadingImages(false);
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setNewImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleRemoveImage = (idx: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleRegisterMachinery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerId || !ownerProfile) return;
    setRegisterMsg('');
    setRegisterError('');

    if (!newName.trim() || !newBrand.trim() || !newModel.trim() || !newLocation.trim()) {
      setRegisterError('Please complete Equipment Name, Brand, Model, and Location.');
      return;
    }

    setSubmittingMachine(true);
    try {
      const categorySlug = newCategory
        .toLowerCase()
        .replace(/\s+/g, '-') as EquipmentItem['category'];
      const primaryImage = newImages[0] || '';
      const newId = `${categorySlug}-${Date.now()}`;
      const yearNum = Number(newYear) || new Date().getFullYear();

      const payload = {
        id: newId,
        owner_id: ownerId,
        name: newName.trim(),
        category: categorySlug,
        category_label: newCategory,
        brand: newBrand.trim(),
        model: newModel.trim(),
        manufacturing_year: yearNum,
        registration_no: newRegNo.trim(),
        specs: `${newBrand.trim()} ${newModel.trim()} · ${newHp.trim() || '50 HP'} · ${newFuel}`,
        horsepower: newHp.trim() || '50 HP',
        fuel_or_drive: newFuel,
        distance_km: 4.0,
        price_per_hour: Number(newRate) || 900,
        daily_rate: Number(newDailyRate) || 6300,
        security_deposit: Number(newDeposit) || 0,
        operator_included: newOperator === 'Yes',
        owner: ownerProfile.full_name || 'Verified Owner',
        owner_village: newLocation.trim(),
        service_radius_km: Number(newRadius) || 25,
        status: 'Available',
        maintenance_status: 'Operational',
        condition_status: newCondition,
        approval_status: 'approved',
        image: primaryImage,
        images: newImages,
        description: newDescription.trim(),
        features: [
          `${newBrand.trim()} ${newModel.trim()}`,
          `Year ${yearNum}`,
          `Condition: ${newCondition}`,
          newOperator === 'Yes' ? 'Operator Included' : 'Self-Drive',
        ],
      };

      const { error } = await supabase.from('equipment').insert(payload);
      if (error) {
        setRegisterError(error.message);
        return;
      }

      setRegisterMsg(`${payload.name} (${payload.brand} ${payload.model}) saved to Supabase and live in Fleet Dashboard.`);
      setNewName('');
      setNewBrand('');
      setNewModel('');
      setNewRegNo('');
      setNewDescription('');
      setNewImages([]);
      await fetchOwnerData(ownerId);
    } catch (err) {
      setRegisterError(err instanceof Error ? err.message : 'Failed to register equipment.');
    } finally {
      setSubmittingMachine(false);
    }
  };

  const handleUpdateVehicleStatus = async (
    eqId: string,
    nextStatus: VehicleAvailabilityStatus
  ) => {
    if (!ownerId) return;
    setUpdatingStatusId(eqId);
    setStatusFeedback('');

    const nextMaintenance =
      nextStatus === 'Under Maintenance' ? 'Under Maintenance' : 'Operational';

    const { error } = await supabase
      .from('equipment')
      .update({ status: nextStatus, maintenance_status: nextMaintenance })
      .eq('id', eqId)
      .eq('owner_id', ownerId);

    if (error) {
      setStatusFeedback(`Failed to update status: ${error.message}`);
    } else {
      setEquipment((prev) =>
        prev.map((eq) =>
          eq.id === eqId
            ? { ...eq, status: nextStatus, maintenance_status: nextMaintenance }
            : eq
        )
      );
      setEquipmentStatus(
        eqId,
        nextStatus === 'Under Maintenance'
          ? 'Maintenance'
          : nextStatus === 'Available'
          ? 'Available'
          : 'Booked Today'
      );
      setStatusFeedback(`Status updated to "${nextStatus}".`);
    }
    setUpdatingStatusId(null);
  };

  const handleSaveReviewReply = async (reviewId: string) => {
    if (!ownerId) return;
    const replyText = (replyDrafts[reviewId] ?? '').trim();
    if (!replyText) return;

    setSavingReplyId(reviewId);
    const { error } = await supabase
      .from('reviews')
      .update({ owner_reply: replyText })
      .eq('id', reviewId)
      .eq('owner_id', ownerId);

    if (!error) {
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, owner_reply: replyText } : r))
      );
      setEditingReplyId(null);
    }
    setSavingReplyId(null);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  const handleProfileSaved = (updated: RoleProfile) => {
    if (!ownerProfile) return;
    setOwnerProfile({
      ...ownerProfile,
      full_name: updated.name,
      age: updated.age,
      phone: updated.phone,
      email: updated.email,
      location: updated.location,
      business_name: updated.extra,
      avatar_url: updated.avatar,
    });
  };

  const availableCount = equipment.filter((e) => e.status === 'Available').length;
  const recentBookings = bookings.slice(0, 5);

  const navContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-5">
        <Link to="/" className="flex items-center gap-2.5 px-2 py-1">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#E9F5EA] text-[#075C35]">
            <span className="material-symbols-outlined icon-filled text-[18px]">grid_view</span>
          </span>
          <span className="font-headline text-[20px] font-bold tracking-[-0.025em] text-[#17251C]">
            {t('brand')}
          </span>
        </Link>

        <div className="flex flex-col gap-1.5">
          <div className="px-3 pb-1 text-[0.71rem] font-bold uppercase tracking-[0.05em] text-[#718078]">
            {t('ownerPortalLabel')}
          </div>
          <nav aria-label="Owner navigation" className="sidebar-nav-3d flex flex-col gap-1">
            {OWNER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileMenuOpen(false);
                    window.scrollTo(0, 0);
                  }}
                  className={`w-full text-left flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label text-[0.86rem] ${
                    active ? 'sidebar-item-active' : 'sidebar-item text-[#17251C]/80'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      active ? 'text-[#075C35]' : 'text-[#718078]'
                    }`}
                  >
                    {tab.icon}
                  </span>
                  <span>{t(tab.key)}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom-left clickable Owner Profile card */}
      {ownerProfile && (
        <button
          type="button"
          onClick={() => {
            setEditProfileOpen(true);
            setMobileMenuOpen(false);
          }}
          className="mt-6 w-full text-left rounded-2xl bg-[#E9F5EA]/90 border border-[#16834B]/20 p-3.5 flex items-center justify-between gap-2.5 hover:bg-[#D7ECD9] transition-colors"
          title="Edit Owner Profile"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-full bg-[#075C35] text-white font-bold text-[12px] flex items-center justify-center overflow-hidden shrink-0">
              {ownerProfile.avatar_url ? (
                <img
                  src={ownerProfile.avatar_url}
                  alt={ownerProfile.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                (ownerProfile.full_name || 'OW')
                  .split(' ')
                  .filter(Boolean)
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()
              )}
            </span>
            <div className="min-w-0">
              <div className="font-label text-[0.82rem] font-semibold text-[#075C35] truncate">
                {ownerProfile.full_name || 'Equipment Owner'}
              </div>
              <div className="text-[0.74rem] text-[#718078]">
                {ownerProfile.age ? `Age ${ownerProfile.age} · ` : ''}
                {equipment.length} Vehicles
              </div>
            </div>
          </div>
          <span className="material-symbols-outlined text-[16px] text-[#075C35] shrink-0">
            edit
          </span>
        </button>
      )}
    </div>
  );

  // Auth loading state
  if (authLoading) {
    return (
      <div className="app-scenic-bg min-h-screen flex items-center justify-center p-6">
        <div className="glass-card p-8 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[36px] text-[#075C35] animate-spin">
            progress_activity
          </span>
          <p className="font-label text-[14px] text-[#718078]">
            Loading your Equipment Owner workspace from Supabase...
          </p>
        </div>
      </div>
    );
  }

  // Unauthenticated gate
  if (!ownerId) {
    return (
      <div className="app-scenic-bg min-h-screen flex items-center justify-center p-6">
        <div className="glass-card max-w-md w-full p-8 text-center flex flex-col items-center gap-4">
          <span className="w-14 h-14 rounded-2xl bg-[#E9F5EA] text-[#075C35] flex items-center justify-center">
            <span className="material-symbols-outlined text-[28px]">lock</span>
          </span>
          <h1 className="font-headline text-[22px] font-bold text-[#17251C]">
            Equipment Owner Sign In Required
          </h1>
          <p className="text-[14px] text-[#718078]">
            Please sign in with your Equipment Owner account to view your registered machinery,
            revenue, booking history, and vehicle statuses from Supabase.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/auth"
              className="px-6 py-2.5 rounded-full bg-[#075C35] text-white font-label text-[14px] font-semibold hover:bg-[#16834B]"
            >
              Go to Sign In / Register
            </Link>
            <Link
              to="/"
              className="px-5 py-2.5 rounded-full border border-[#E5EAE5] bg-white font-label text-[14px] font-semibold text-[#17251C]"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Role guard
  if (ownerProfile && ownerProfile.role !== 'owner' && ownerProfile.role !== 'admin') {
    return (
      <div className="app-scenic-bg min-h-screen flex items-center justify-center p-6">
        <div className="glass-card max-w-md w-full p-8 text-center flex flex-col items-center gap-4">
          <span className="w-14 h-14 rounded-2xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center">
            <span className="material-symbols-outlined text-[28px]">gpp_maybe</span>
          </span>
          <h1 className="font-headline text-[20px] font-bold text-[#17251C]">
            Owner Role Required
          </h1>
          <p className="text-[14px] text-[#718078]">
            You are signed in as <strong>{ownerProfile.role}</strong>. Please sign in with an
            Equipment Owner account to access the Owner Portal.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to={ownerProfile.role === 'farmer' ? '/farmer-dashboard' : '/'}
              className="px-5 py-2.5 rounded-full bg-[#075C35] text-white font-label text-[13px] font-semibold"
            >
              Go to My Portal
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-5 py-2.5 rounded-full border border-[#E5EAE5] bg-white font-label text-[13px] font-semibold"
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-scenic-bg min-h-screen overflow-x-clip lg:grid lg:grid-cols-[262px_1fr] flex flex-col text-[#17251C]">
      <aside className="hidden lg:flex glass-sidebar flex-col p-4 sticky top-0 h-screen overflow-y-auto">
        {navContent}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[270px] max-w-[82vw] glass-sidebar h-full p-4 overflow-y-auto">
            {navContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="min-h-16 py-2 sm:py-0 glass-topbar px-3 sm:px-5 md:px-6 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open owner menu"
              className="lg:hidden w-9 h-9 rounded-full bg-[#F7F9F4] border border-[#E5EAE5] flex items-center justify-center shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
            <h1 className="font-headline text-[1rem] sm:text-[1.1rem] font-bold tracking-[-0.02em] text-[#17251C] truncate">
              {t(OWNER_TABS.find((tab) => tab.id === activeTab)?.key || 'ownerFleetDashboard')}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <LanguageSwitcher />
            <span className="hidden sm:inline-flex px-3.5 py-1.5 rounded-full bg-[#E9F5EA] text-[#075C35] font-label text-[13px] font-semibold tabular-nums">
              {t('ownerTotalRevenue')}: ₹{revenueMetrics.totalRevenue.toLocaleString('en-IN')}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign Out"
              className="w-9 h-9 rounded-full bg-white border border-[#E5EAE5] flex items-center justify-center text-[#718078] hover:text-[#B91C1C] hover:border-[#FECACA]"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-3.5 sm:p-5 md:p-7 flex flex-col gap-4 sm:gap-6 w-full min-w-0">
          {dataError && (
            <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px] font-medium">
              {dataError}
            </div>
          )}

          {/* 1. FLEET DASHBOARD */}
          {activeTab === 'fleet' && (
            <>
              <section className="glass-card p-6 flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="w-14 h-14 rounded-2xl bg-[#E9F5EA] text-[#075C35] flex items-center justify-center font-headline text-[22px] font-bold overflow-hidden shrink-0">
                      {ownerProfile?.avatar_url ? (
                        <img
                          src={ownerProfile.avatar_url}
                          alt={ownerProfile.full_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        (ownerProfile?.full_name || 'OW')
                          .split(' ')
                          .filter(Boolean)
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()
                      )}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${statusBadgeStyle(
                            ownerProfile?.verification_status || 'pending'
                          )}`}
                        >
                          {ownerProfile?.verification_status === 'verified'
                            ? 'Verified Owner'
                            : `Verification: ${ownerProfile?.verification_status || 'pending'}`}
                        </span>
                        {ownerProfile?.business_name && (
                          <span className="text-[12px] font-medium text-[#718078]">
                            {ownerProfile.business_name}
                          </span>
                        )}
                      </div>
                      <h2 className="font-headline text-[22px] font-bold text-[#17251C] mt-1">
                        {ownerProfile?.full_name || 'Equipment Owner'}
                      </h2>
                      <p className="text-[14px] text-[#718078]">
                        Age: <strong>{ownerProfile?.age ?? '—'}</strong> · Contact:{' '}
                        <strong>{ownerProfile?.phone || 'Not set'}</strong>
                        {ownerProfile?.location ? ` · ${ownerProfile.location}` : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('register')}
                    className="px-5 py-2.5 rounded-full bg-[#075C35] text-white font-label text-[13px] font-semibold hover:bg-[#16834B] transition-colors"
                  >
                    + Register Machinery
                  </button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-[#E5EAE5]">
                  <div className="p-4 rounded-xl bg-[#F7F9F4]">
                    <div className="text-[12px] font-semibold text-[#718078]">
                      Total Vehicles Owned
                    </div>
                    <div className="font-headline text-[24px] font-bold text-[#075C35] tabular-nums mt-1">
                      {equipment.length}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F7F9F4]">
                    <div className="text-[12px] font-semibold text-[#718078]">
                      Total Equipment Count
                    </div>
                    <div className="font-headline text-[24px] font-bold text-[#17251C] tabular-nums mt-1">
                      {equipment.length} Units
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F7F9F4]">
                    <div className="text-[12px] font-semibold text-[#718078]">
                      Available Equipment
                    </div>
                    <div className="font-headline text-[24px] font-bold text-[#075C35] tabular-nums mt-1">
                      {availableCount}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F7F9F4]">
                    <div className="text-[12px] font-semibold text-[#718078]">Total Revenue</div>
                    <div className="font-headline text-[24px] font-bold text-[#075C35] tabular-nums mt-1">
                      ₹{revenueMetrics.totalRevenue.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </section>

              {/* Registered Fleet */}
              <section className="glass-card overflow-x-auto">
                <div className="p-5 border-b border-[#E5EAE5] flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-title text-[17px] font-bold text-[#17251C]">
                    Registered Fleet ({equipment.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('status')}
                    className="text-[13px] font-semibold text-[#075C35] hover:underline"
                  >
                    Manage Status of Vehicle →
                  </button>
                </div>
                {equipment.length === 0 ? (
                  <div className="p-8 text-center flex flex-col items-center gap-3">
                    <span className="material-symbols-outlined text-[36px] text-[#718078]">
                      agriculture
                    </span>
                    <p className="text-[14px] text-[#718078]">
                      No machinery registered under your owner account yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('register')}
                      className="px-5 py-2 rounded-full bg-[#075C35] text-white font-label text-[13px] font-semibold"
                    >
                      Register Machinery
                    </button>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                        <th className="py-3 px-4">Equipment Name</th>
                        <th className="py-3 px-4">Equipment Details</th>
                        <th className="py-3 px-4">Location</th>
                        <th className="py-3 px-4">Rental Price</th>
                        <th className="py-3 px-4">Availability</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                      {equipment.map((eq) => (
                        <tr key={eq.id}>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-9 rounded-lg bg-[#E9F5EA] overflow-hidden flex items-center justify-center shrink-0">
                                {eq.image ? (
                                  <img
                                    src={eq.image}
                                    alt={eq.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="material-symbols-outlined text-[18px] text-[#075C35]">
                                    agriculture
                                  </span>
                                )}
                              </div>
                              <div>
                                <div className="font-semibold text-[#17251C]">{eq.name}</div>
                                <div className="text-[12px] text-[#718078]">
                                  {eq.registration_no || eq.category_label}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-[#718078]">
                            <div>
                              {[eq.brand, eq.model, eq.manufacturing_year].filter(Boolean).join(' · ') ||
                                eq.category_label}
                            </div>
                            <div className="text-[12px]">
                              {eq.horsepower} · Condition: {eq.condition_status}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">{eq.owner_village || '—'}</td>
                          <td className="py-3.5 px-4 tabular-nums">
                            <div className="font-semibold text-[#17251C]">
                              ₹{eq.price_per_hour}/hr
                            </div>
                            {eq.daily_rate > 0 && (
                              <div className="text-[12px] text-[#718078]">
                                ₹{eq.daily_rate}/day
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-[12px] font-semibold ${statusBadgeStyle(
                                eq.status
                              )}`}
                            >
                              {eq.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>

              {/* Recent Booking Activity */}
              <section className="glass-card overflow-x-auto">
                <div className="p-5 border-b border-[#E5EAE5] flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-title text-[17px] font-bold text-[#17251C]">
                    Recent Booking Activity ({bookings.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('history')}
                    className="text-[13px] font-semibold text-[#075C35] hover:underline"
                  >
                    View Vehicle Used History →
                  </button>
                </div>
                {recentBookings.length === 0 ? (
                  <div className="p-6 text-center text-[14px] text-[#718078]">
                    No booking activity recorded for your equipment yet.
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                        <th className="py-3 px-4">Booking ID</th>
                        <th className="py-3 px-4">Equipment</th>
                        <th className="py-3 px-4">Farmer</th>
                        <th className="py-3 px-4">Date &amp; Duration</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                      {recentBookings.map((bk) => (
                        <tr key={bk.id}>
                          <td className="py-3 px-4 font-mono text-[12px] text-[#718078]">
                            {bk.id}
                          </td>
                          <td className="py-3 px-4 font-semibold">{bk.equipment_name}</td>
                          <td className="py-3 px-4">{bk.farmer_name}</td>
                          <td className="py-3 px-4 tabular-nums text-[13px]">
                            {bk.booking_date || bk.date_label} · {bk.duration_hours} hrs
                          </td>
                          <td className="py-3 px-4 font-semibold text-[#075C35] tabular-nums">
                            ₹{Number(bk.total_price || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-[12px] font-semibold ${statusBadgeStyle(
                                bk.status
                              )}`}
                            >
                              {bk.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            </>
          )}

          {/* 2. REGISTER MACHINERY */}
          {activeTab === 'register' && (
            <section className="glass-card p-6 max-w-4xl flex flex-col gap-5">
              <div>
                <h2 className="font-headline text-[22px] font-bold text-[#17251C]">
                  Register New Machinery
                </h2>
                <p className="text-[14px] text-[#718078]">
                  Add your agricultural machinery details, images, condition, and rental pricing to
                  Supabase.
                </p>
              </div>

              <form
                onSubmit={handleRegisterMachinery}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {/* Equipment Images Upload */}
                <div className="sm:col-span-2 lg:col-span-3 p-4 rounded-xl bg-[#F7F9F4] border border-[#E5EAE5] flex flex-col gap-3">
                  <label className="text-[12px] font-semibold text-[#17251C]">
                    Equipment Images (Upload Files to Supabase Storage or Add Image URL)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer px-4 py-2 rounded-full bg-[#E9F5EA] text-[#075C35] font-label text-[12px] font-semibold hover:bg-[#D7ECD9]">
                      <span>{uploadingImages ? 'Uploading...' : 'Upload Images'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={uploadingImages}
                        onChange={handleImageFileUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Or paste equipment image URL..."
                      className="flex-1 min-w-[180px] rounded-xl border border-[#E5EAE5] bg-white px-3 py-1.5 text-[13px]"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-4 py-1.5 rounded-full border border-[#E5EAE5] bg-white font-label text-[12px] font-semibold hover:border-[#075C35]"
                    >
                      Add URL
                    </button>
                  </div>
                  {newImages.length > 0 && (
                    <div className="flex flex-wrap gap-3 pt-1">
                      {newImages.map((src, idx) => (
                        <div
                          key={`${src}-${idx}`}
                          className="relative w-24 h-18 rounded-xl overflow-hidden border border-[#E5EAE5] bg-white"
                        >
                          <img src={src} alt={`Equipment ${idx + 1}`} className="w-full h-16 object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            aria-label="Remove image"
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-[12px] flex items-center justify-center"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Equipment Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Kubota MU5501 Tractor"
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Equipment Category *
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  >
                    <option>Tractor</option>
                    <option>Harvester</option>
                    <option>Cultivator</option>
                    <option>Rotavator</option>
                    <option>Seed Drill</option>
                    <option>Sprayer</option>
                    <option>Power Tiller</option>
                    <option>Thresher</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">Brand *</label>
                  <input
                    type="text"
                    required
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    placeholder="e.g. Mahindra / Kubota"
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">Model *</label>
                  <input
                    type="text"
                    required
                    value={newModel}
                    onChange={(e) => setNewModel(e.target.value)}
                    placeholder="e.g. MU5501 4WD"
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Manufacturing Year *
                  </label>
                  <input
                    type="number"
                    required
                    min={1985}
                    max={2030}
                    value={newYear}
                    onChange={(e) => setNewYear(e.target.value)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px] tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Equipment Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Mandya North"
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Hourly Rental Price (₹/hr) *
                  </label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={newRate}
                    onChange={(e) => setNewRate(Number(e.target.value))}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px] tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Daily Rental Price (₹/day) *
                  </label>
                  <input
                    type="number"
                    required
                    min={500}
                    value={newDailyRate}
                    onChange={(e) => setNewDailyRate(Number(e.target.value))}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px] tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Equipment Condition
                  </label>
                  <select
                    value={newCondition}
                    onChange={(e) =>
                      setNewCondition(
                        e.target.value as 'Excellent' | 'Good' | 'Fair' | 'Needs Service'
                      )
                    }
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  >
                    <option value="Excellent">Excellent</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="Needs Service">Needs Service</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Registration / Plate No.
                  </label>
                  <input
                    type="text"
                    value={newRegNo}
                    onChange={(e) => setNewRegNo(e.target.value)}
                    placeholder="KA-11-AG-4820"
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Horsepower / Capacity
                  </label>
                  <input
                    type="text"
                    value={newHp}
                    onChange={(e) => setNewHp(e.target.value)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Fuel / Drive Type
                  </label>
                  <select
                    value={newFuel}
                    onChange={(e) => setNewFuel(e.target.value)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  >
                    <option>Diesel</option>
                    <option>PTO</option>
                    <option>Electric / Battery</option>
                    <option>3-Point Hitch</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Security Deposit (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newDeposit}
                    onChange={(e) => setNewDeposit(Number(e.target.value))}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px] tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Operator Included
                  </label>
                  <select
                    value={newOperator}
                    onChange={(e) => setNewOperator(e.target.value)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  >
                    <option value="Yes">Yes — Operator Included</option>
                    <option value="No">No — Self-Drive</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Service Radius (km)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={150}
                    value={newRadius}
                    onChange={(e) => setNewRadius(Number(e.target.value))}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px] tabular-nums"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3 flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Equipment Description
                  </label>
                  <textarea
                    rows={3}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Describe attachments, fuel efficiency, GPS availability, and supported crops..."
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3 pt-2">
                  <button
                    type="submit"
                    disabled={submittingMachine}
                    className="w-full py-3 rounded-full bg-[#075C35] text-white font-label text-[14px] font-semibold hover:bg-[#16834B] transition-colors disabled:opacity-60"
                  >
                    {submittingMachine ? 'Saving to Supabase...' : 'Register Machinery'}
                  </button>
                </div>
              </form>

              {registerError && (
                <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px] font-medium">
                  {registerError}
                </div>
              )}
              {registerMsg && (
                <div className="p-4 rounded-xl bg-[#E9F5EA] text-[#075C35] text-[14px] font-semibold flex flex-wrap items-center justify-between gap-2">
                  <span>✓ {registerMsg}</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('fleet')}
                    className="underline text-[13px]"
                  >
                    View in Fleet Dashboard →
                  </button>
                </div>
              )}
            </section>
          )}

          {/* 3. TOTAL REVENUE */}
          {activeTab === 'revenue' && (
            <>
              <section className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="glass-card p-5">
                  <div className="text-[12px] font-semibold text-[#718078]">Total Revenue</div>
                  <div className="font-headline text-[26px] font-bold text-[#075C35] tabular-nums mt-1">
                    ₹{revenueMetrics.totalRevenue.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="glass-card p-5">
                  <div className="text-[12px] font-semibold text-[#718078]">Monthly Revenue</div>
                  <div className="font-headline text-[26px] font-bold text-[#17251C] tabular-nums mt-1">
                    ₹{revenueMetrics.monthlyRevenue.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="glass-card p-5">
                  <div className="text-[12px] font-semibold text-[#718078]">Net Earnings</div>
                  <div className="font-headline text-[26px] font-bold text-[#075C35] tabular-nums mt-1">
                    ₹{revenueMetrics.netEarnings.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="glass-card p-5">
                  <div className="text-[12px] font-semibold text-[#718078]">
                    Completed Payments ({revenueMetrics.completedCount})
                  </div>
                  <div className="font-headline text-[24px] font-bold text-[#075C35] tabular-nums mt-1">
                    ₹{revenueMetrics.completedAmount.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="glass-card p-5">
                  <div className="text-[12px] font-semibold text-[#718078]">
                    Pending Payments ({revenueMetrics.pendingCount})
                  </div>
                  <div className="font-headline text-[24px] font-bold text-[#B45309] tabular-nums mt-1">
                    ₹{revenueMetrics.pendingAmount.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="glass-card p-5">
                  <div className="text-[12px] font-semibold text-[#718078]">
                    Platform Commission
                  </div>
                  <div className="font-headline text-[24px] font-bold text-[#17251C] tabular-nums mt-1">
                    ₹{revenueMetrics.totalCommission.toLocaleString('en-IN')}
                  </div>
                </div>
              </section>

              {/* Booking-Wise Earnings */}
              <section className="glass-card overflow-x-auto">
                <div className="p-5 border-b border-[#E5EAE5]">
                  <h2 className="font-title text-[17px] font-bold text-[#17251C]">
                    Booking-Wise Earnings
                  </h2>
                </div>
                {bookingWiseEarnings.length === 0 ? (
                  <div className="p-6 text-center text-[14px] text-[#718078]">
                    No booking earnings recorded yet.
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                        <th className="py-3 px-4">Booking ID</th>
                        <th className="py-3 px-4">Equipment</th>
                        <th className="py-3 px-4">Farmer</th>
                        <th className="py-3 px-4">Gross Amount</th>
                        <th className="py-3 px-4">Commission</th>
                        <th className="py-3 px-4">Net Earnings</th>
                        <th className="py-3 px-4">Payment Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                      {bookingWiseEarnings.map((row) => (
                        <tr key={row.bookingId}>
                          <td className="py-3 px-4 font-mono text-[12px] text-[#718078]">
                            {row.bookingId}
                          </td>
                          <td className="py-3 px-4 font-semibold">{row.equipmentName}</td>
                          <td className="py-3 px-4">{row.farmerName}</td>
                          <td className="py-3 px-4 tabular-nums">
                            ₹{row.gross.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 tabular-nums text-[#718078]">
                            ₹{row.commission.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 font-bold text-[#075C35] tabular-nums">
                            ₹{row.net.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-[12px] font-semibold ${statusBadgeStyle(
                                row.paymentStatus
                              )}`}
                            >
                              {row.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>

              {/* Transaction History */}
              <section className="glass-card overflow-x-auto">
                <div className="p-5 border-b border-[#E5EAE5]">
                  <h2 className="font-title text-[17px] font-bold text-[#17251C]">
                    Transaction History
                  </h2>
                </div>
                {payments.length === 0 ? (
                  <div className="p-6 text-center text-[14px] text-[#718078]">
                    No transactions recorded yet.
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                        <th className="py-3 px-4">Invoice</th>
                        <th className="py-3 px-4">Transaction ID</th>
                        <th className="py-3 px-4">Method</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Net Amount</th>
                        <th className="py-3 px-4">Payment</th>
                        <th className="py-3 px-4">Payout</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                      {payments.map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 px-4 font-mono text-[12px]">{p.invoice_number}</td>
                          <td className="py-3 px-4 font-mono text-[12px] text-[#718078]">
                            {p.transaction_id || '—'}
                          </td>
                          <td className="py-3 px-4">{p.payment_method}</td>
                          <td className="py-3 px-4 tabular-nums text-[13px]">
                            {new Date(p.paid_at || p.created_at).toLocaleDateString('en-IN')}
                          </td>
                          <td className="py-3 px-4 font-bold text-[#075C35] tabular-nums">
                            ₹{Number(p.owner_net_amount || p.booking_amount).toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-[12px] font-semibold ${statusBadgeStyle(
                                p.payment_status
                              )}`}
                            >
                              {p.payment_status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-[12px] font-semibold ${statusBadgeStyle(
                                p.payout_status
                              )}`}
                            >
                              {p.payout_status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            </>
          )}

          {/* 4. VEHICLE USED HISTORY */}
          {activeTab === 'history' && (
            <section className="glass-card overflow-x-auto">
              <div className="p-5 border-b border-[#E5EAE5] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-title text-[17px] font-bold text-[#17251C]">
                    Vehicle Used History &amp; Completed Bookings
                  </h2>
                  <p className="text-[13px] text-[#718078]">
                    Equipment usage dates, farmer details, rental duration, and booking amounts.
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-full bg-[#F7F9F4] border border-[#E5EAE5]">
                  {(['All', 'Completed', 'Active', 'Cancelled'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setHistoryFilter(f)}
                      className={`px-3.5 py-1 rounded-full font-label text-[12px] font-semibold transition-colors ${
                        historyFilter === f
                          ? 'bg-[#075C35] text-white'
                          : 'text-[#718078] hover:text-[#17251C]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {filteredHistory.length === 0 ? (
                <div className="p-8 text-center text-[14px] text-[#718078]">
                  No vehicle usage history found for this filter.
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                      <th className="py-3.5 px-4">Booking ID</th>
                      <th className="py-3.5 px-4">Equipment Name</th>
                      <th className="py-3.5 px-4">Farmer Name</th>
                      <th className="py-3.5 px-4">Usage Date</th>
                      <th className="py-3.5 px-4">Duration</th>
                      <th className="py-3.5 px-4">Booking Amount</th>
                      <th className="py-3.5 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                    {filteredHistory.map((bk) => {
                      const pay = paymentByBookingId.get(bk.id);
                      const amount = pay
                        ? Number(pay.booking_amount || pay.total_amount)
                        : Number(bk.total_price || 0);
                      return (
                        <tr key={bk.id}>
                          <td className="py-3.5 px-4 font-mono text-[12px] text-[#718078]">
                            {bk.id}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#17251C]">
                            {bk.equipment_name}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-[#17251C]">{bk.farmer_name}</div>
                            {bk.farmer_location && (
                              <div className="text-[12px] text-[#718078]">{bk.farmer_location}</div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 tabular-nums text-[13px]">
                            {bk.booking_date || bk.date_label}
                          </td>
                          <td className="py-3.5 px-4 tabular-nums">{bk.duration_hours} hrs</td>
                          <td className="py-3.5 px-4 font-bold text-[#075C35] tabular-nums">
                            ₹{amount.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-[12px] font-semibold ${statusBadgeStyle(
                                bk.status
                              )}`}
                            >
                              {bk.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </section>
          )}

          {/* 5. REVIEW AND FEEDBACK */}
          {activeTab === 'reviews' && (
            <section className="flex flex-col gap-4">
              <div className="glass-card p-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-title text-[17px] font-bold text-[#17251C]">
                    Verified Farmer Reviews ({qualifiedReviews.length})
                  </h2>
                  <p className="text-[13px] text-[#718078]">
                    Feedback from farmers with completed bookings on your equipment.
                  </p>
                </div>
              </div>

              {qualifiedReviews.length === 0 ? (
                <div className="glass-card p-8 text-center text-[14px] text-[#718078]">
                  No reviews from completed bookings yet.
                </div>
              ) : (
                qualifiedReviews.map((r) => {
                  const eqName = equipmentById.get(r.equipment_id)?.name || r.equipment_id;
                  const isEditing = editingReplyId === r.id;
                  return (
                    <article key={r.id} className="glass-card p-6 flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-title text-[16px] font-bold text-[#17251C]">
                            {r.farmer_name} · <span className="text-[#075C35]">{eqName}</span>
                          </div>
                          <div className="text-[12px] text-[#718078]">
                            {new Date(r.created_at).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                            {r.booking_id ? ` · Booking #${r.booking_id}` : ''}
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-[#FFFBEB] text-[#B45309] font-semibold text-[13px]">
                          {'★'.repeat(r.rating)} ({r.rating}.0)
                        </span>
                      </div>

                      <p className="text-[14px] text-[#17251C]/90">{r.comment}</p>

                      {r.owner_reply && !isEditing ? (
                        <div className="p-3.5 rounded-xl bg-[#F7F9F4] border border-[#E5EAE5] flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="text-[11px] font-bold uppercase text-[#075C35]">
                              Your Response
                            </div>
                            <p className="text-[13px] text-[#17251C] mt-0.5">{r.owner_reply}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setReplyDrafts((prev) => ({ ...prev, [r.id]: r.owner_reply }));
                              setEditingReplyId(r.id);
                            }}
                            className="text-[12px] font-semibold text-[#075C35] hover:underline"
                          >
                            Edit Reply
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row gap-2 pt-1">
                          <input
                            type="text"
                            value={replyDrafts[r.id] ?? ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))
                            }
                            placeholder="Write an owner response to this farmer..."
                            className="flex-1 rounded-xl border border-[#E5EAE5] bg-white px-3.5 py-2 text-[13px]"
                          />
                          <button
                            type="button"
                            disabled={savingReplyId === r.id}
                            onClick={() => handleSaveReviewReply(r.id)}
                            className="px-4 py-2 rounded-full bg-[#075C35] text-white font-label text-[12px] font-semibold hover:bg-[#16834B] disabled:opacity-60"
                          >
                            {savingReplyId === r.id ? 'Saving...' : 'Send Reply'}
                          </button>
                          {isEditing && (
                            <button
                              type="button"
                              onClick={() => setEditingReplyId(null)}
                              className="px-4 py-2 rounded-full border border-[#E5EAE5] bg-white font-label text-[12px] font-semibold"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </section>
          )}

          {/* 6. STATUS OF VEHICLE */}
          {activeTab === 'status' && (
            <section className="flex flex-col gap-4">
              {statusFeedback && (
                <div className="p-3.5 rounded-xl bg-[#E9F5EA] text-[#075C35] text-[13px] font-semibold">
                  {statusFeedback}
                </div>
              )}

              {equipment.length === 0 ? (
                <div className="glass-card p-8 text-center text-[14px] text-[#718078]">
                  No equipment registered yet. Register machinery first to manage its status.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {equipment.map((eq) => (
                    <article
                      key={eq.id}
                      className="glass-card p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-16 h-12 rounded-xl bg-[#E9F5EA] overflow-hidden flex items-center justify-center shrink-0">
                            {eq.image ? (
                              <img
                                src={eq.image}
                                alt={eq.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="material-symbols-outlined text-[22px] text-[#075C35]">
                                agriculture
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-title text-[16px] font-bold text-[#17251C] truncate">
                              {eq.name}
                            </h3>
                            <p className="text-[13px] text-[#718078]">
                              {eq.owner_village || 'Location not set'} ·{' '}
                              <span className="font-semibold text-[#17251C] tabular-nums">
                                ₹{eq.price_per_hour}/hr
                              </span>
                              {eq.daily_rate > 0 ? ` (₹${eq.daily_rate}/day)` : ''}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-[12px] font-semibold shrink-0 ${statusBadgeStyle(
                            eq.status
                          )}`}
                        >
                          {eq.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E5EAE5]">
                        {VEHICLE_STATUS_OPTIONS.map((opt) => {
                          const isCurrent = eq.status === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={isCurrent || updatingStatusId === eq.id}
                              onClick={() => handleUpdateVehicleStatus(eq.id, opt)}
                              className={`px-3 py-1.5 rounded-full font-label text-[12px] font-semibold transition-colors ${
                                isCurrent
                                  ? 'bg-[#075C35] text-white cursor-default'
                                  : 'bg-[#F7F9F4] text-[#17251C] border border-[#E5EAE5] hover:border-[#075C35]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {editProfileOpen && (
        <ProfileEditModal
          role="owner"
          onClose={() => setEditProfileOpen(false)}
          onSaved={handleProfileSaved}
        />
      )}
    </div>
  );
};
