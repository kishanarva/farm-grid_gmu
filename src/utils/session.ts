import { EQUIPMENT_LIST, EquipmentItem, PriorityQueueItem } from '../data/mockData';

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
  } catch {
    // ignore storage errors
  }
}

export function addFarmerBooking(booking: FarmerBooking): void {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    const all: FarmerBooking[] = raw ? JSON.parse(raw) : [...DEFAULT_BOOKINGS];
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify([booking, ...all]));
  } catch {
    // ignore storage errors
  }
}

