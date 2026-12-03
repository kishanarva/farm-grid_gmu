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

const DEFAULT_BOOKINGS: FarmerBooking[] = [
  {
    id: 'bk-1',
    farmerName: 'Ramesh Gowda',
    equipmentName: 'Mahindra 575 DI Tractor',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBllc2InvPQNBsW719u_iItgsxVPyuqmK8I2snylIrTyG8EmClGk37IJ9drj2qArDvFfc6_nAa2vX3mFfnnfTHD69p0Xq5wqY7rWDny3uB1aLh85zoddfMMrse_k9rHdr-w2HRFiwv8M32IUVMSnKZCWuD-sku8SNasPQ0Pnc0DYP8hyu0Rm-VsOmKWVWun9ZGo1WO-RX-afsHjpDpHDWI2Jo9TSH-DIl8-FQzmUIQwNH_IUqOeXlO3DVwGF3hSyy4-m-Vf',
    dateLabel: 'Jun 16, 2026 · 9:00 AM',
    status: 'Confirmed',
  },
  {
    id: 'bk-2',
    farmerName: 'Ramesh Gowda',
    equipmentName: 'Swaraj 744 FE Tractor',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrAPXFd7OBQRiJaHGWuDwd7sia--ZtgihMsGzVQ5Gur5X47B2a1Qh9KtsXENm9zMVd5Q8PArnQli8969_g796As9G7-J5K3aG4R1HvI6rpN1rsVPT8TDsedY-RDg8c3J6P8KK020cgOjSXtDxyTZ4fcpIVDLUYLWDZ2XazeLlPXTjdEX5bLhfdai1vvL2IIATf2dgOD05xLauyWy3TTeReyVzdsN9LdTywOaMieNSe7WwvQcNTnt-5tX5vC5EToqNNt-gw',
    dateLabel: 'Jun 17, 2026 · 6:00 AM',
    status: 'Pending',
  },
  {
    id: 'bk-3',
    farmerName: 'Ramesh Gowda',
    equipmentName: 'Combine Harvester X9',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCkskQSG8B-fmxFRf9TUe1aWTbfqLlMuU5Hs9Di37KUUOmn_OOf8LqXW2Bukgwqvz-qhqvBq5i-lttHGzHNhUN1uCiRYw4_zgI0iLKNoytoXFPqba9_j-9VrkqIbipPXb8JPMP2M96-6HSDWRUhYRXiIDMN5MpB0k3WvVkim6ABzEC6FntbeQAn7QUZb7oi2dPRR7CqiwLGy4eSPFVvRUg1IdTjbe4fyFvVfhTKP-z12bHKrMoyMETmToy9tB2kmlNa3W9lwg',
    dateLabel: 'Jun 18, 2026 · 9:00 AM',
    status: 'Confirmed',
  },
  {
    id: 'bk-4',
    farmerName: 'Farmer Ravi',
    equipmentName: 'Combine Harvester X9',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCkskQSG8B-fmxFRf9TUe1aWTbfqLlMuU5Hs9Di37KUUOmn_OOf8LqXW2Bukgwqvz-qhqvBq5i-lttHGzHNhUN1uCiRYw4_zgI0iLKNoytoXFPqba9_j-9VrkqIbipPXb8JPMP2M96-6HSDWRUhYRXiIDMN5MpB0k3WvVkim6ABzEC6FntbeQAn7QUZb7oi2dPRR7CqiwLGy4eSPFVvRUg1IdTjbe4fyFvVfhTKP-z12bHKrMoyMETmToy9tB2kmlNa3W9lwg',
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
    return all.filter((b) => b.farmerName.trim().toLowerCase() === normalized);
  } catch {
    return DEFAULT_BOOKINGS.filter(
      (b) => b.farmerName.trim().toLowerCase() === farmerName.trim().toLowerCase()
    );
  }
}

export interface WeatherTelemetry {
  cityLabel: string;
  tempC: number;
  condition: string;
  rainProb: number;
  humidity: number;
  windKmh: number;
  status: 'OPTIMAL' | 'MODERATE' | 'HIGH RISK';
  criticality: 'MANAGEABLE' | 'CRITICAL';
  decision: string;
  rainWindow: string;
  weatherBonus: number;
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
  } catch {
    // ignore storage errors
  }
}

export function getAllBookings(): FarmerBooking[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_BOOKINGS;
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

    return [...custom, ...EQUIPMENT_LIST].map((eq) => ({
      ...eq,
      status: statusMap[eq.id] ?? eq.status,
    }));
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
        }
      }
    }
  } catch {
    // Graceful fallback to localStorage if offline or tables are not yet created
  }
}

