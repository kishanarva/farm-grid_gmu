import { EQUIPMENT_LIST, EquipmentItem, PriorityQueueItem } from '../data/mockData';
import { supabase } from '../lib/supabase';

export interface FarmerBooking {
  id: string;
  farmerName: string;
  equipmentName: string;
  image: string;
  dateLabel: string;
  status: 'Confirmed' | 'Pending' | 'Completed';
}

const FARMER_KEY = 'farmgrid_logged_in_farmer';
const BOOKINGS_KEY = 'farmgrid_farmer_bookings';

export function resolveFastImage(url: string | undefined, nameHint = ''): string {
  if (url && !url.includes('lh3.googleusercontent.com')) return url;
  const n = nameHint.toLowerCase();
  if (n.includes('swaraj')) return '/images/swaraj-tractor.jpg?v=2';
  if (n.includes('john deere')) return '/images/john-deere-5310.jpg?v=2';
  if (n.includes('harvester') || n.includes('thresher')) return '/images/combine-harvester.jpg?v=2';
  if (n.includes('power') && n.includes('tiller')) return '/images/power-tiller.jpg?v=2';
  if (n.includes('rotavator') || n.includes('tiller')) return '/images/rotavator-tiller.jpg?v=2';
  if (n.includes('seed')) return '/images/seed-drill.jpg?v=2';
  if (n.includes('cultivator')) return '/images/cultivator.jpg?v=2';
  if (n.includes('sprayer')) return '/images/boom-sprayer.jpg?v=2';
  return '/images/mahindra-tractor.jpg?v=2';
}

const DEFAULT_BOOKINGS: FarmerBooking[] = [
  {
    id: 'bk-1',
    farmerName: 'Ramesh Gowda',
    equipmentName: 'Mahindra 575 DI Tractor',
    image: '/images/mahindra-tractor.jpg?v=2',
    dateLabel: 'Jun 16, 2026 · 9:00 AM',
    status: 'Confirmed',
  },
  {
    id: 'bk-2',
    farmerName: 'Ramesh Gowda',
    equipmentName: 'Swaraj 744 FE Tractor',
    image: '/images/swaraj-tractor.jpg?v=2',
    dateLabel: 'Jun 17, 2026 · 6:00 AM',
    status: 'Pending',
  },
  {
    id: 'bk-3',
    farmerName: 'Ramesh Gowda',
    equipmentName: 'Combine Harvester X9',
    image: '/images/combine-harvester.jpg?v=2',
    dateLabel: 'Jun 18, 2026 · 9:00 AM',
    status: 'Confirmed',
  },
  {
    id: 'bk-4',
    farmerName: 'Farmer Ravi',
    equipmentName: 'Combine Harvester X9',
    image: '/images/combine-harvester.jpg?v=2',
    dateLabel: 'Dec 03, 2026 · 10:00 AM',
    status: 'Confirmed',
  },
];

export function getLoggedInFarmer(): string {
  return localStorage.getItem(FARMER_KEY) || 'Ramesh Gowda';
}

export function setLoggedInFarmer(name: string): void {
  localStorage.setItem(FARMER_KEY, name);
  void supabase.from('app_state').upsert({ key: 'loggedInFarmer', value: name });
}

export function getBookingsForFarmer(farmerName: string): FarmerBooking[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    const all: FarmerBooking[] = raw ? JSON.parse(raw) : DEFAULT_BOOKINGS;
    const normalized = farmerName.trim().toLowerCase();
    return all
      .filter((b) => b.farmerName.trim().toLowerCase() === normalized)
      .map((b) => ({ ...b, image: resolveFastImage(b.image, b.equipmentName) }));
  } catch {
    return DEFAULT_BOOKINGS.filter(
      (b) => b.farmerName.trim().toLowerCase() === farmerName.trim().toLowerCase()
    );
  }
}

export interface DailyWeatherForecast {
  date: string;
  dayLabel: string;
  tempMinC: number;
  tempMaxC: number;
  rainProb: number;
  windMaxKmh: number;
  condition: string;
  window: 'Optimal' | 'Morning Slot' | 'Urgent / Paused';
}

export interface WeatherTelemetry {
  cityLabel: string;
  tempC: number;
  apparentTempC?: number;
  condition: string;
  rainProb: number;
  currentRainProb?: number;
  humidity: number;
  windKmh: number;
  status: 'OPTIMAL' | 'MODERATE' | 'HIGH RISK';
  criticality: 'MANAGEABLE' | 'CRITICAL';
  decision: string;
  rainWindow: string;
  weatherBonus: number;
  fetchedAt?: string;
  dailyForecast?: DailyWeatherForecast[];
}

const WEATHER_KEY = 'farmgrid_synced_weather';
const LATEST_REQUEST_XAI_KEY = 'farmgrid_latest_request_xai';
const REQUEST_DRAFT_KEY = 'farmgrid_request_draft';

export interface RequestDraft {
  resourceType: string;
  farmerName: string;
  farmName: string;
  locationInput: string;
  standingCrop: string;
  cropStage: string;
  targetDate: string;
  startTime: string;
  durationHours: number;
  cropReadiness: string;
}

export function saveRequestDraft(draft: RequestDraft): void {
  try {
    localStorage.setItem(REQUEST_DRAFT_KEY, JSON.stringify(draft));
    void supabase.from('app_state').upsert({ key: 'requestDraft', value: draft });
  } catch {
    // ignore storage errors
  }
}

export interface RoleProfile {
  name: string;
  age: number;
  phone: string;
  email: string;
  location: string;
  extra: string;
  avatar: string;
}

const ROLE_PROFILES_KEY = 'farmgrid_role_profiles';

const DEFAULT_ROLE_PROFILES: Record<'farmer' | 'owner' | 'admin', RoleProfile> = {
  farmer: {
    name: 'Ramesh Gowda',
    age: 38,
    phone: '+91 98450 11223',
    email: 'ramesh.gowda@farmgrid.coop',
    location: 'Mandya North, Karnataka',
    extra: 'Paddy & Sugarcane · 12.5 Acres',
    avatar: '',
  },
  owner: {
    name: 'Rajesh Patel',
    age: 42,
    phone: '+91 98450 77889',
    email: 'rajesh.patel@farmgrid.coop',
    location: 'Mandya, Maddur, Srirangapatna, Pandavapura (25 km radius)',
    extra: 'Verified Fleet Owner · 5 Vehicles',
    avatar: '',
  },
  admin: {
    name: 'Dr. Kavitha Rao',
    age: 45,
    phone: '+91 98450 99001',
    email: 'kavitha.rao@farmgrid.coop',
    location: 'Mandya & Mysuru District Hub',
    extra: 'Regional Coordinator (Admin)',
    avatar: '',
  },
};

export function getRoleProfile(role: 'farmer' | 'owner' | 'admin'): RoleProfile {
  try {
    const raw = localStorage.getItem(ROLE_PROFILES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const base = parsed[role] || DEFAULT_ROLE_PROFILES[role];
    if (role === 'farmer') {
      return { ...base, name: getLoggedInFarmer() };
    }
    return base;
  } catch {
    return DEFAULT_ROLE_PROFILES[role];
  }
}

export function saveRoleProfile(
  role: 'farmer' | 'owner' | 'admin',
  profile: RoleProfile
): void {
  try {
    const raw = localStorage.getItem(ROLE_PROFILES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    parsed[role] = profile;
    localStorage.setItem(ROLE_PROFILES_KEY, JSON.stringify(parsed));
    if (role === 'farmer' && profile.name.trim()) {
      setLoggedInFarmer(profile.name.trim());
    }
    void supabase.from('profiles').upsert({
      role,
      name: profile.name,
      age: profile.age,
      phone: profile.phone,
      email: profile.email,
      location: profile.location,
      extra: profile.extra,
      avatar: profile.avatar,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // ignore storage errors
  }
}

export function getRequestDraft(): RequestDraft | null {
  try {
    const raw = localStorage.getItem(REQUEST_DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLatestRequestXAI(item: PriorityQueueItem): void {
  try {
    localStorage.setItem(LATEST_REQUEST_XAI_KEY, JSON.stringify(item));
    void supabase.from('app_state').upsert({ key: 'latestRequestXAI', value: item });
  } catch {
    // ignore storage errors
  }
}

export function getLatestRequestXAI(): PriorityQueueItem | null {
  try {
    const raw = localStorage.getItem(LATEST_REQUEST_XAI_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const DEFAULT_WEATHER: WeatherTelemetry = {
  cityLabel: 'JAIPUR, RAJASTHAN',
  tempC: 24,
  condition: 'Clear',
  rainProb: 0,
  humidity: 34,
  windKmh: 3.3,
  status: 'OPTIMAL',
  criticality: 'MANAGEABLE',
  decision: 'Weather conditions analysed. Clear dry window ideal for field operations.',
  rainWindow: 'N/A',
  weatherBonus: 0,
};

export function getSyncedWeather(): WeatherTelemetry {
  try {
    const raw = localStorage.getItem(WEATHER_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_WEATHER;
  } catch {
    return DEFAULT_WEATHER;
  }
}

export function setSyncedWeather(weather: WeatherTelemetry): void {
  try {
    localStorage.setItem(WEATHER_KEY, JSON.stringify(weather));
    void supabase.from('app_state').upsert({ key: 'syncedWeather', value: weather });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('farmgrid:data-updated'));
    }
  } catch {
    // ignore storage errors
  }
}

export function getAllBookings(): FarmerBooking[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    return (raw ? (JSON.parse(raw) as FarmerBooking[]) : DEFAULT_BOOKINGS).map((b) => ({
      ...b,
      image: resolveFastImage(b.image, b.equipmentName),
    }));
  } catch {
    return DEFAULT_BOOKINGS;
  }
}

const CUSTOM_EQUIPMENT_KEY = 'farmgrid_custom_equipment';
const EQUIPMENT_STATUS_KEY = 'farmgrid_equipment_statuses';

export function getSharedEquipment(): EquipmentItem[] {
  try {
    const customRaw = localStorage.getItem(CUSTOM_EQUIPMENT_KEY);
    const custom: EquipmentItem[] = customRaw ? JSON.parse(customRaw) : [];
    const statusRaw = localStorage.getItem(EQUIPMENT_STATUS_KEY);
    const statusMap: Record<string, EquipmentItem['status']> = statusRaw
      ? JSON.parse(statusRaw)
      : {};

    const mergedById = new Map<string, EquipmentItem>();
    for (const eq of [...custom, ...EQUIPMENT_LIST]) {
      if (!mergedById.has(eq.id)) {
        mergedById.set(eq.id, {
          ...eq,
          image: resolveFastImage(eq.image, eq.name),
          status: statusMap[eq.id] ?? eq.status,
        });
      }
    }
    return Array.from(mergedById.values());
  } catch {
    return EQUIPMENT_LIST;
  }
}

export function addRegisteredEquipment(item: EquipmentItem): void {
  try {
    const customRaw = localStorage.getItem(CUSTOM_EQUIPMENT_KEY);
    const custom: EquipmentItem[] = customRaw ? JSON.parse(customRaw) : [];
    localStorage.setItem(CUSTOM_EQUIPMENT_KEY, JSON.stringify([item, ...custom]));
    void supabase.from('equipment').upsert({
      id: item.id,
      name: item.name,
      category: item.category,
      category_label: item.categoryLabel,
      specs: item.specs,
      horsepower: item.horsepower,
      fuel_or_drive: item.fuelOrDrive,
      distance_km: item.distanceKm,
      price_per_hour: item.pricePerHour,
      rating: item.rating,
      reviews: item.reviews,
      owner: item.owner,
      owner_village: item.ownerVillage,
      status: item.status,
      image: item.image,
      description: item.description,
      features: item.features,
    });
  } catch {
    // ignore storage errors
  }
}

export function setEquipmentStatus(id: string, status: EquipmentItem['status']): void {
  try {
    const statusRaw = localStorage.getItem(EQUIPMENT_STATUS_KEY);
    const statusMap: Record<string, EquipmentItem['status']> = statusRaw
      ? JSON.parse(statusRaw)
      : {};
    statusMap[id] = status;
    localStorage.setItem(EQUIPMENT_STATUS_KEY, JSON.stringify(statusMap));
    void supabase.from('equipment').update({ status }).eq('id', id);
    void supabase.from('app_state').upsert({ key: 'equipmentStatusMap', value: statusMap });
  } catch {
    // ignore storage errors
  }
}

export function addFarmerBooking(booking: FarmerBooking): void {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    const all: FarmerBooking[] = raw ? JSON.parse(raw) : [...DEFAULT_BOOKINGS];
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify([booking, ...all]));
    void supabase.from('bookings').upsert({
      id: booking.id,
      farmer_name: booking.farmerName,
      equipment_name: booking.equipmentName,
      image: booking.image,
      date_label: booking.dateLabel,
      status: booking.status,
    });
  } catch {
    // ignore storage errors
  }
}

export async function syncFromSupabase(): Promise<void> {
  try {
    const [profilesRes, equipmentRes, bookingsRes, stateRes] = await Promise.all([
      supabase.from('profiles').select('*'),
      supabase.from('equipment').select('*').order('created_at', { ascending: false }),
      supabase.from('bookings').select('*').order('created_at', { ascending: false }),
      supabase.from('app_state').select('*'),
    ]);

    if (!profilesRes.error && profilesRes.data && profilesRes.data.length > 0) {
      const nextProfiles: Record<string, RoleProfile> = {};
      for (const row of profilesRes.data) {
        nextProfiles[row.role] = {
          name: row.name,
          age: row.age,
          phone: row.phone,
          email: row.email,
          location: row.location,
          extra: row.extra,
          avatar: row.avatar || '',
        };
      }
      localStorage.setItem(ROLE_PROFILES_KEY, JSON.stringify(nextProfiles));
    }

    if (!equipmentRes.error && equipmentRes.data && equipmentRes.data.length > 0) {
      const mapped: EquipmentItem[] = equipmentRes.data.map((row) => ({
        id: row.id,
        name: row.name,
        category: row.category,
        categoryLabel: row.category_label,
        specs: row.specs,
        horsepower: row.horsepower,
        fuelOrDrive: row.fuel_or_drive,
        distanceKm: Number(row.distance_km),
        pricePerHour: Number(row.price_per_hour),
        rating: Number(row.rating),
        reviews: Number(row.reviews),
        owner: row.owner,
        ownerVillage: row.owner_village,
        status: row.status,
        image: row.image,
        description: row.description,
        features: Array.isArray(row.features) ? row.features : [],
      }));
      localStorage.setItem(CUSTOM_EQUIPMENT_KEY, JSON.stringify(mapped));
    }

    if (!bookingsRes.error && bookingsRes.data && bookingsRes.data.length > 0) {
      const mappedBookings: FarmerBooking[] = bookingsRes.data.map((row) => ({
        id: row.id,
        farmerName: row.farmer_name,
        equipmentName: row.equipment_name,
        image: row.image,
        dateLabel: row.date_label,
        status: row.status,
      }));
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(mappedBookings));
    }

    if (!stateRes.error && stateRes.data) {
      for (const row of stateRes.data) {
        if (row.key === 'loggedInFarmer' && typeof row.value === 'string') {
          localStorage.setItem(FARMER_KEY, row.value);
        } else if (row.key === 'syncedWeather') {
          localStorage.setItem(WEATHER_KEY, JSON.stringify(row.value));
        } else if (row.key === 'requestDraft') {
          localStorage.setItem(REQUEST_DRAFT_KEY, JSON.stringify(row.value));
        } else if (row.key === 'latestRequestXAI') {
          localStorage.setItem(LATEST_REQUEST_XAI_KEY, JSON.stringify(row.value));
        } else if (row.key === 'equipmentStatusMap') {
          localStorage.setItem(EQUIPMENT_STATUS_KEY, JSON.stringify(row.value));
        } else if (row.key === 'paidInvoices') {
          localStorage.setItem(PAID_INVOICES_KEY, JSON.stringify(row.value));
        }
      }
    }

    // Ensure an actively signed-in Supabase user's profile overrides generic app_state defaults
    await hydrateAuthenticatedUserProfile();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('farmgrid:data-updated'));
    }
  } catch {
    // Graceful fallback to localStorage if offline or tables are not yet created
  }
}

const PAID_INVOICES_KEY = 'farmgrid_paid_invoices';

export function getPaidInvoiceIds(): string[] {
  try {
    const raw = localStorage.getItem(PAID_INVOICES_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function markInvoicePaid(invoiceId: string): void {
  try {
    const existing = new Set(getPaidInvoiceIds());
    existing.add(invoiceId);
    const list = Array.from(existing);
    localStorage.setItem(PAID_INVOICES_KEY, JSON.stringify(list));
    void supabase.from('app_state').upsert({ key: 'paidInvoices', value: list });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('farmgrid:data-updated'));
    }
  } catch {
    // ignore storage errors
  }
}

export interface FarmerPaymentItem {
  id: string;
  equipment: string;
  date: string;
  hours: number;
  amount: number;
  status: 'Paid' | 'Due';
}

export function getPaymentsForFarmer(farmerName: string): FarmerPaymentItem[] {
  const paidSet = new Set(getPaidInvoiceIds());
  const equipmentCatalog = getSharedEquipment();

  return getBookingsForFarmer(farmerName).map((bk) => {
    const id = `INV-${bk.id.replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase() || 'BOOK'}`;
    const hrsMatch = bk.dateLabel.match(/\((\d+(?:\.\d+)?)\s*hrs?\)/i);
    const hours = hrsMatch ? Math.max(1, Number(hrsMatch[1])) : 4;

    const eqLower = bk.equipmentName.toLowerCase();
    const matchedEq =
      equipmentCatalog.find((e) => eqLower.includes(e.name.toLowerCase())) ||
      equipmentCatalog.find((e) => eqLower.includes(e.categoryLabel.toLowerCase()));
    const hourlyRate = matchedEq?.pricePerHour ?? (eqLower.includes('harvester') ? 2500 : 850);

    const isPaid = bk.status === 'Completed' || paidSet.has(id);
    return {
      id,
      equipment: bk.equipmentName,
      date: bk.dateLabel.split('·')[0].trim(),
      hours,
      amount: Math.round(hourlyRate * hours),
      status: isPaid ? 'Paid' : 'Due',
    };
  });
}

export function getFarmerBookingStats(farmerName: string): {
  activeCount: number;
  previousCount: number;
  completedCount: number;
  totalSpent: number;
} {
  const bookings = getBookingsForFarmer(farmerName);
  const payments = getPaymentsForFarmer(farmerName);

  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0);
  const todayMs = todayMidnight.getTime();

  let activeCount = 0;
  let previousCount = 0;
  let completedCount = 0;

  for (const bk of bookings) {
    if (bk.status === 'Completed') {
      completedCount += 1;
      previousCount += 1;
      continue;
    }
    activeCount += 1;
    const rawDate = bk.dateLabel.split('·')[0].trim();
    const parsedDate = new Date(rawDate);
    if (!Number.isNaN(parsedDate.getTime())) {
      parsedDate.setHours(0, 0, 0, 0);
      if (parsedDate.getTime() < todayMs) {
        previousCount += 1;
      }
    }
  }

  const totalSpent = payments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + p.amount, 0);

  return {
    activeCount,
    previousCount,
    completedCount,
    totalSpent,
  };
}

export interface HydratedAuthProfileResult {
  signedIn: boolean;
  blocked: boolean;
  roleMismatch?: boolean;
  role: 'farmer' | 'owner' | 'admin';
  fullName: string;
}

export async function hydrateAuthenticatedUserProfile(
  fallbackRole: 'farmer' | 'owner' | 'admin' = 'farmer',
  enforceRoleMatch = false
): Promise<HydratedAuthProfileResult> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { signedIn: false, blocked: false, role: fallbackRole, fullName: getLoggedInFarmer() };
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (profile?.account_status === 'suspended' || profile?.account_status === 'deactivated') {
      await supabase.auth.signOut();
      return { signedIn: false, blocked: true, role: fallbackRole, fullName: '' };
    }

    const meta = (user.user_metadata || {}) as Record<string, unknown>;
    const rawRole = String(
      profile?.role || meta.role || (enforceRoleMatch ? 'farmer' : fallbackRole)
    )
      .trim()
      .toLowerCase();
    const actualRole: 'farmer' | 'owner' | 'admin' =
      rawRole === 'owner' ? 'owner' : rawRole === 'admin' ? 'admin' : 'farmer';

    if (enforceRoleMatch && actualRole !== fallbackRole) {
      await supabase.auth.signOut();
      return {
        signedIn: false,
        blocked: false,
        roleMismatch: true,
        role: actualRole,
        fullName: '',
      };
    }

    const fullName =
      String(profile?.full_name || meta.full_name || user.email?.split('@')[0] || 'Farmer').trim();
    const email = String(profile?.email || user.email || '').trim();
    const phone = String(profile?.phone || meta.phone || '').trim();
    const location = String(profile?.location || profile?.village || meta.location || '').trim();
    const crop = String(profile?.primary_crop || meta.primary_crop || '').trim();
    const acres = String(profile?.farm_size_acres || meta.farm_size_acres || '').trim();
    const business = String(profile?.business_name || '').trim();

    const extra =
      actualRole === 'owner'
        ? business || 'Verified Fleet Owner'
        : actualRole === 'admin'
        ? 'Regional Coordinator (Admin)'
        : [crop, acres ? `${acres} Acres` : ''].filter(Boolean).join(' · ') || 'FarmGrid Farmer';

    saveRoleProfile(actualRole, {
      name: fullName,
      age: typeof profile?.age === 'number' ? profile.age : 35,
      phone,
      email,
      location: location || 'Mandya, Karnataka',
      extra,
      avatar: String(profile?.avatar_url || ''),
    });

    if (actualRole === 'farmer') {
      localStorage.setItem(FARMER_KEY, fullName);
    }

    // Fetch live bookings for this authenticated user from Supabase and merge with local bookings
    const { data: userBookings } = await supabase
      .from('bookings')
      .select('id, farmer_name, equipment_name, image, date_label, status')
      .or(`farmer_id.eq.${user.id},farmer_name.ilike.${fullName}`)
      .order('created_at', { ascending: false });

    if (userBookings && userBookings.length > 0) {
      const existing = getAllBookings();
      const seenIds = new Set<string>();
      const merged: FarmerBooking[] = [];
      for (const row of userBookings) {
        const mappedStatus: FarmerBooking['status'] =
          row.status === 'Pending' || row.status === 'Pending Approval'
            ? 'Pending'
            : row.status === 'Completed'
            ? 'Completed'
            : 'Confirmed';
        seenIds.add(row.id);
        merged.push({
          id: row.id,
          farmerName: row.farmer_name || fullName,
          equipmentName: row.equipment_name,
          image: resolveFastImage(row.image, row.equipment_name),
          dateLabel: row.date_label,
          status: mappedStatus,
        });
      }
      for (const item of existing) {
        if (!seenIds.has(item.id)) merged.push(item);
      }
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(merged));
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('farmgrid:data-updated'));
    }

    return { signedIn: true, blocked: false, role: actualRole, fullName };
  } catch {
    return { signedIn: false, blocked: false, role: fallbackRole, fullName: getLoggedInFarmer() };
  }
}

