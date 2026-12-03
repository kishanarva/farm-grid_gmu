export interface EquipmentItem {
  id: string;
  name: string;
  category:
    | 'tractor'
    | 'harvester'
    | 'rotavator'
    | 'power-tiller'
    | 'seed-drill'
    | 'cultivator'
    | 'sprayer'
    | 'thresher';
  categoryLabel: string;
  specs: string;
  horsepower: string;
  fuelOrDrive: string;
  distanceKm: number;
  pricePerHour: number;
  rating: number;
  reviews: number;
  owner: string;
  ownerVillage: string;
  status: 'Available' | 'Booked Today' | 'Maintenance';
  image: string;
  description: string;
  features: string[];
}

export interface PriorityQueueItem {
  id: string;
  rank: number;
  farmer: string;
  village: string;
  machinery: string;
  cropStage: string;
  areaAcres: number;
  weatherRisk: string;
  weatherSeverity: 'high' | 'moderate' | 'low';
  urgency: 'Critical' | 'High' | 'Medium' | 'Low';
  score: number;
  reasonShort: string;
  status: 'Dispatching' | 'Queued' | 'Scheduled' | 'Deferred';
  aiSummary: string;
  factors: {
    weather: { pct: number; pts: number; note: string };
    crop: { pct: number; pts: number; note: string };
    area: { pct: number; pts: number; note: string };
    wait: { pct: number; pts: number; note: string };
  };
  increasingFactors: { label: string; pts: string }[];
  decreasingFactors: { label: string; pts: string }[];
}

export interface ScheduleSlot {
  id: string;
  equipmentId: string;
  equipmentName: string;
  category: 'Tractors' | 'Harvesters' | 'Rotavators';
  equipmentStatus: 'Active' | 'Available';
  bookings: {
    id: string;
    label: string;
    startCol: number;
    spanCols: number;
    variant: 'primary' | 'success' | 'accent' | 'conflict';
  }[];
}

export interface ConflictItem {
  id: string;
  equipment: string;
  timeWindow: string;
  farmerA: string;
  farmerB: string;
  reason: string;
  severity: 'High' | 'Medium';
  status: 'Unresolved' | 'Resolved';
  recommendedAction: string;
}

export const HERO_TRACTOR_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrBqLAoL8njRJO82R9O_RV5kj0BjpOJqX6hDdNM8msVtl_MYKMqtHeEaIjW8hENQuibiMoINVQNeD2nZP8EosjY_nCdjyw2E4vbf_thNAfa6YbnOGuYyVQ8FtzDAHk96cb9vB2Asi4ZfwI-mdXXhJooObkTRgAjO_jeNqH5PoykdiPaDTIQThg6icv47LIWbIsZdrc6wPZUQah7qAAwJTbaCxyvgkJZSw6dfh-0_nWRiHvLEMesxMZ0KkPi2zg';

export const AI_AVATAR_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrCQbbf0bYpDmF7tWZfZPhQh4H--HBLcith7hjeCiya17seihvZVESbsmF8tKonEl88EiUku2Bdz6iAT-mRZlTO83h1aQXjobtK7RZSqwxAK0j9NdrhypoFsGCs8BhwV2Tc2lzSnZLxzwBTZKgBTEGymghONoIg8X-J_pISVg-UcEB59w-Rwv_KZwmFEfqCJ88SpBr8VmMrkLsiOuELKeJ8YFIg2DqTKS1UvCjYCpK_gsLguqAb7vciOEsU';

export const FARMER_AVATAR_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrABNkha9tXR7TVVDiBst97Ug-plQh2rl4yRw2bZtDEYNi7Td5320_0QzySXNcWBTKcbalXHnOKYCf_8t-dlrmlXcaq8G0nYzajhXbV0HqZkAuA9akeVF0GsueO-JwQYgkfnyZGYFNgX_cu2FsG_qqoTQrH0hiG_boF0WdyAXNrMg8JD_SJel0q_iafdsFhbXt4bw0wEZNbKsV6Rpuk3OFPtgrrkIgJy7hnXq9JADW5HJzlmmy4wsdmirIQD6v3f';

export const PADDY_BANNER_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrDc1VB5V-Csj6PXFTSexvc7d6BdiKTBoSTK1m_n4UTny6PVhljzAUgX2rR0oVGtWJjbpFigIXyOoxUnQYcSDqiD3lTcq_9JVX8KJDgFAzAM-0n832WIPPoVZ_3p4R8Pu6D-Meh7Yjm_NQYMP53RewP8D3ZAiidouHnLNpOl3TS67tpLVMAzkYweiQ-l4Efwn7APfOGGYEp4FE9IEEbJOwGrAZJUmqrXQJgVZ4Au1K-sujwbWSupCt29L_4';

export const EQUIPMENT_LIST: EquipmentItem[] = [
  {
    id: 'mahindra-575-di',
    name: 'Mahindra 575 DI Tractor',
    category: 'tractor',
    categoryLabel: 'Tractor',
    specs: '80 HP · Diesel · 4.5 km away',
    horsepower: '80 HP',
    fuelOrDrive: 'Diesel',
    distanceKm: 4.5,
    pricePerHour: 850,
    rating: 4.8,
    reviews: 124,
    owner: 'Rajesh Patel',
    ownerVillage: 'Mandya North',
    status: 'Available',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBllc2InvPQNBsW719u_iItgsxVPyuqmK8I2snylIrTyG8EmClGk37IJ9drj2qArDvFfc6_nAa2vX3mFfnnfTHD69p0Xq5wqY7rWDny3uB1aLh85zoddfMMrse_k9rHdr-w2HRFiwv8M32IUVMSnKZCWuD-sku8SNasPQ0Pnc0DYP8hyu0Rm-VsOmKWVWun9ZGo1WO-RX-afsHjpDpHDWI2Jo9TSH-DIl8-FQzmUIQwNH_IUqOeXlO3DVwGF3hSyy4-m-Vf',
    description:
      'High-torque 4-cylinder tractor ideal for heavy ploughing, rotavation, and haulage across wet paddy and sugarcane fields.',
    features: ['GPS Tracked', 'Operator Included', 'Dual Clutch PTO', 'Fuel Efficient'],
  },
  {
    id: 'swaraj-744-fe',
    name: 'Swaraj 744 FE Tractor',
    category: 'tractor',
    categoryLabel: 'Tractor',
    specs: '48 HP · Diesel · 7.0 km away',
    horsepower: '48 HP',
    fuelOrDrive: 'Diesel',
    distanceKm: 7.0,
    pricePerHour: 800,
    rating: 4.7,
    reviews: 98,
    owner: 'Mahesh Gowda',
    ownerVillage: 'Srirangapatna',
    status: 'Available',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrAPXFd7OBQRiJaHGWuDwd7sia--ZtgihMsGzVQ5Gur5X47B2a1Qh9KtsXENm9zMVd5Q8PArnQli8969_g796As9G7-J5K3aG4R1HvI6rpN1rsVPT8TDsedY-RDg8c3J6P8KK020cgOjSXtDxyTZ4fcpIVDLUYLWDZ2XazeLlPXTjdEX5bLhfdai1vvL2IIATf2dgOD05xLauyWy3TTeReyVzdsN9LdTywOaMieNSe7WwvQcNTnt-5tX5vC5EToqNNt-gw',
    description:
      'Reliable mid-range utility tractor with multispeed PTO, suited for seed drilling, spraying, and medium tilling.',
    features: ['Standby Certified', 'Power Steering', 'Operator Included', 'Oil Immersed Brakes'],
  },
  {
    id: 'combine-harvester-x9',
    name: 'Combine Harvester X9',
    category: 'harvester',
    categoryLabel: 'Harvester',
    specs: '110 HP · Diesel · 8.0 km away',
    horsepower: '110 HP',
    fuelOrDrive: 'Diesel',
    distanceKm: 8.0,
    pricePerHour: 2500,
    rating: 4.9,
    reviews: 64,
    owner: 'Vikram Rao',
    ownerVillage: 'Maddur',
    status: 'Available',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCkskQSG8B-fmxFRf9TUe1aWTbfqLlMuU5Hs9Di37KUUOmn_OOf8LqXW2Bukgwqvz-qhqvBq5i-lttHGzHNhUN1uCiRYw4_zgI0iLKNoytoXFPqba9_j-9VrkqIbipPXb8JPMP2M96-6HSDWRUhYRXiIDMN5MpB0k3WvVkim6ABzEC6FntbeQAn7QUZb7oi2dPRR7CqiwLGy4eSPFVvRUg1IdTjbe4fyFvVfhTKP-z12bHKrMoyMETmToy9tB2kmlNa3W9lwg',
    description:
      'High-capacity grain combine harvester with low grain loss sensor and rapid unloading auger for paddy and wheat.',
    features: ['14ft Cutter Bar', 'Grain Loss Monitor', 'Trained Operator', 'Night LED Array'],
  },
  {
    id: 'shaktiman-rotavator',
    name: 'Shaktiman 6ft Rotavator',
    category: 'rotavator',
    categoryLabel: 'Rotavator',
    specs: '45+ HP · PTO · 3.2 km away',
    horsepower: '45+ HP',
    fuelOrDrive: 'PTO',
    distanceKm: 3.2,
    pricePerHour: 550,
    rating: 4.6,
    reviews: 52,
    owner: 'Kiran Reddy',
    ownerVillage: 'Pandavapura',
    status: 'Available',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDzKobHD0jFhIOe--4aLDYaKvWg2tY1rrz5lBZGGxfi3DnabWLQkJ-ZCohxVAxi4mmEsCVP_ArkCyTWAyyqhiMcXjtXmsmrlO7LKnpkCI-t3Ikxx1V1tsz2c6XeK-NPLSGw8hB7vDn3gj8pgF3SglcWw_N9lR2LzuHSfCM1QZoJGCjdwa4R5_cIDYowzHgaKO8MdGO8JamgNzr9BUx3J4UUAuwbzso2-oUG4A9p8AquuNdAUZwzPQWysGeHRsQ',
    description:
      'Heavy-duty 42-blade L-type rotavator for fine seedbed preparation and residue incorporation.',
    features: ['42 Boron Blades', 'Multi-Speed Gearbox', 'Adjustable Depth Skid'],
  },
  {
    id: 'john-deere-5310',
    name: 'John Deere 5310 Tractor',
    category: 'tractor',
    categoryLabel: 'Tractor',
    specs: '55 HP · Diesel · 5.8 km away',
    horsepower: '55 HP',
    fuelOrDrive: 'Diesel',
    distanceKm: 5.8,
    pricePerHour: 920,
    rating: 4.9,
    reviews: 141,
    owner: 'Anand Verma',
    ownerVillage: 'Mandya South',
    status: 'Booked Today',
    image: HERO_TRACTOR_IMAGE,
    description:
      'Turbocharged 55 HP tractor with 4WD option and high hydraulic lift capacity for demanding field operations.',
    features: ['4WD Traction', '2000 kg Lift', 'Operator Included', 'Live Telemetry'],
  },
  {
    id: 'heavy-rotary-tiller',
    name: 'Heavy Rotary Tiller Combo',
    category: 'rotavator',
    categoryLabel: 'Rotavator',
    specs: '65 HP · Diesel · 6.1 km away',
    horsepower: '65 HP',
    fuelOrDrive: 'Diesel',
    distanceKm: 6.1,
    pricePerHour: 1050,
    rating: 4.7,
    reviews: 77,
    owner: 'Basavaiah S.',
    ownerVillage: 'Malavalli',
    status: 'Available',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrD8hs_l8fGUmAY2LIEKDFdZmgp4ko68kww05q4TCVfJf5Q_eBMjsrrILBZKZJszG5SQ2gROgSJbjJJHBD9qrTsPDwDymO-NqS-iNrI9XdB1toH5es9ZSzFBhM4B9EvyClvEXOOQkIx4TQvoCCjTLIS-s4ruhrOSX2e8ECt-9xk92WWUDlj3cV27Vz1hCCQu5ucnEY6UlNRPELQSCW97Bzk_QdWIE57bAoCP7Rgt_veV4SxGjOsLASItQgpFD4UwfSXV',
    description:
      'Tractor + heavy rotary tiller combo for single-pass deep soil pulverization.',
    features: ['Single-Pass Prep', 'Combo Rate', 'Operator Included'],
  },
  {
    id: 'vst-shakti-tiller',
    name: 'VST Shakti 130 DI Tiller',
    category: 'power-tiller',
    categoryLabel: 'Power Tiller',
    specs: '13 HP · Diesel · 2.4 km away',
    horsepower: '13 HP',
    fuelOrDrive: 'Diesel',
    distanceKm: 2.4,
    pricePerHour: 380,
    rating: 4.7,
    reviews: 43,
    owner: 'Mohan Rao',
    ownerVillage: 'Nagamangala',
    status: 'Available',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBQ8Nvhl5Nx5eYJuPNsmTYWrZbR0xNSbn0wcICJdhBsu4AbFQ_9CaVozexkSshoXWQzpttUSKr2fpkCS0MX2WbocSWHCpzwiso6s6tmabDkddDxXPbjV8xG6qhlGvf82m-P-XC_cNx6jyXT9pd4sqhWFlBDiKWDQ1i4YF0Z5JmGxCelJ7gnAuAF3ek5mLsjtMSkYhnJ0P7zQtG1oTjFbwWOkosiY31lLFaSMOCBsMpvlrU_nBMHOnFKZntzj53g2A',
    description:
      'Compact walk-behind power tiller ideal for inter-cultivation, orchard rows, and small terraced plots.',
    features: ['Compact Footprint', 'Low Fuel Burn', 'Easy Maneuver'],
  },
  {
    id: 'multi-row-seed-drill',
    name: 'Multi-Row Seed Drill',
    category: 'seed-drill',
    categoryLabel: 'Seed Drill',
    specs: '9-Row · PTO · 5.1 km away',
    horsepower: '9-Row',
    fuelOrDrive: 'PTO',
    distanceKm: 5.1,
    pricePerHour: 480,
    rating: 4.8,
    reviews: 61,
    owner: 'Praveen K.',
    ownerVillage: 'Mandya Central',
    status: 'Available',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrAgPikvi-cHPdXPwDXhb92HJQpr0TN4OwbkQTKObjt1RWJKHU9c7R5G_nLsvZafZ_gTHpJBZp4vSbLCk-0SmDVqGWKmP_hh8Y-iV89HRmH1tGtQbQKllWBg3VkgMvvcTIxh9EuQfCXE44wy8Zu62POTulcQgSrEvL5eh7CgoKiY1Myj7rmC0pOH6ZHL5ja0v776B52CkfJuTkJa95FiDd4edn_CTczGE7hxhqrHv0HaY2RZ_JZmVxFf23GyA3WI',
    description:
      'Precision 9-row zero-till seed & fertilizer drill with uniform depth control.',
    features: ['9-Row Precision', 'Fertilizer Hopper', 'Uniform Depth'],
  },
  {
    id: 'spring-cultivator',
    name: '9-Tyne Spring Cultivator',
    category: 'cultivator',
    categoryLabel: 'Cultivator',
    specs: '45+ HP · 3-Point · 3.9 km away',
    horsepower: '45+ HP',
    fuelOrDrive: '3-Point Hitch',
    distanceKm: 3.9,
    pricePerHour: 420,
    rating: 4.6,
    reviews: 39,
    owner: 'Harish N.',
    ownerVillage: 'Krishnarajpet',
    status: 'Available',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBIubKRCbJdJSoWe6KMA9KAkhnYvlbaNhMbzzUa95ib8BBAvrvbrs__VWZ5Viu2_392_lzBghaS_8q4ElpsKUuRvtcialR1aYQAM0SWFt9q7eL-EDZ1AO8oreB2HS3GRFwm88jFwzmgIWhXw5nHEwo2MnnV72s9F-B9FTqiHNhdUJoZTHzVwvkn2X1yohpoPMJTuCeQnQVE_1dNk5K6iSqPxNcLlZzM4dK8vCw5vSjWg9P4k5gPJLyubv3mjlnI',
    description:
      'Spring-loaded 9-tyne rigid cultivator for primary & secondary soil loosening.',
    features: ['Spring-Loaded Tynes', 'Quick Hitch', 'Weed Control'],
  },
  {
    id: 'boom-sprayer-400l',
    name: '400L Boom Sprayer',
    category: 'sprayer',
    categoryLabel: 'Sprayer',
    specs: '400L Tank · 12m Boom · 4.2 km away',
    horsepower: '400L Tank',
    fuelOrDrive: '12m Boom',
    distanceKm: 4.2,
    pricePerHour: 500,
    rating: 4.8,
    reviews: 54,
    owner: 'Deepak S.',
    ownerVillage: 'Maddur',
    status: 'Available',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrC8WD43U3yW1UjnMDDIzxhfm7_m0AF-yhDB9P9EE9xPaPeyVDmVKHBIhK1c-klFIUq98RDB02TuvUdzU_l9JePVboyqqH71PR-09IV5VEtgmpior7yTqSdvZJBf7s7U5N6IphdghTf3EXwEzixn3hG4s0824YecpNZz2kBeimrHHGLXpWbge9kgyQExi031hn-32Q3d4eJc9xqN5ksCTtAZm7bOl2_3-IyE2yyK4JoBxeLGFQkB0EZBSuMO',
    description:
      'Tractor-mounted 400L hydraulic boom sprayer with anti-drift nozzles for uniform crop protection.',
    features: ['12m Folding Boom', 'Anti-Drift Nozzles', '400L Poly Tank'],
  },
  {
    id: 'multi-crop-thresher',
    name: 'Multi-Crop Grain Thresher',
    category: 'thresher',
    categoryLabel: 'Thresher',
    specs: '2.5 Ton/hr · PTO · 6.4 km away',
    horsepower: '2.5 Ton/hr',
    fuelOrDrive: 'PTO',
    distanceKm: 6.4,
    pricePerHour: 750,
    rating: 4.9,
    reviews: 83,
    owner: 'Nagaraj B.',
    ownerVillage: 'Pandavapura',
    status: 'Available',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrD3C8fg59sfpUoUweq3jT-Ma_hV-PlIyiORo4wqwtIx5NmA9-qP5Esc3r8Z1G6U49mfgMkLH6ue4IMFUlL-4AAyLOLNu_iHVb6wwh8IdPihHlUurcEkTvY5f0qbTYd5LXU6qyFjyntiXILEYJwcu7IA_P4ADCOnbOYzEGsrNbWpikHkCWBwzG7K6bj9Mzgp8JzJLLVYwkQ2ck7VuMkP7TVgXNbp9Rf1l0z2uAzFLPjCSWiUx4Hzwz1AfsVl1g',
    description:
      'High-output multi-crop thresher with dual blower cleaning for paddy, ragi, maize, and pulses.',
    features: ['2.5 Ton/hr Output', 'Dual Blower Clean', 'Low Breakage'],
  },
];

export const PRIORITY_QUEUE: PriorityQueueItem[] = [
  {
    id: 'pq-1',
    rank: 1,
    farmer: 'Ramesh Gowda',
    village: 'Mandya North',
    machinery: 'Combine Harvester X9',
    cropStage: 'Paddy · Harvesting',
    areaAcres: 12.5,
    weatherRisk: 'High (Rain 48h)',
    weatherSeverity: 'high',
    urgency: 'Critical',
    score: 92,
    reasonShort: 'Peak harvest vulnerability + 48h rain risk; dispatch immediately.',
    status: 'Dispatching',
    aiSummary:
      'This farmer received the highest priority because heavy rainfall is expected within 48 hours, the paddy crop is at its mature harvesting stage, and a 12.5-acre plot requires immediate combine harvester dispatch to prevent yield loss.',
    factors: {
      weather: { pct: 34, pts: 31, note: '82% probability of heavy rain in 48 hours.' },
      crop: { pct: 28, pts: 26, note: 'Paddy is at peak harvesting window; delay risks grain shattering.' },
      area: { pct: 20, pts: 18, note: '12.5-acre contiguous plot maximizes harvester efficiency.' },
      wait: { pct: 18, pts: 17, note: '12h queue wait time; immediate dispatch requested.' },
    },
    increasingFactors: [
      { label: 'Heavy rainfall forecast within 48h', pts: '+18 pts' },
      { label: 'Crop at critical harvesting stage', pts: '+14 pts' },
      { label: 'Waiting >12 hours in regional queue', pts: '+9 pts' },
    ],
    decreasingFactors: [
      { label: 'Harvester travel distance (8.0 km)', pts: '-5 pts' },
      { label: 'Recent booking completed 4 days ago', pts: '-3 pts' },
    ],
  },
  {
    id: 'pq-2',
    rank: 2,
    farmer: 'Lakshmi Devi',
    village: 'Srirangapatna',
    machinery: 'Mahindra 575 DI Tractor',
    cropStage: 'Sugarcane · Ripening',
    areaAcres: 8.0,
    weatherRisk: 'High (Rain 48h)',
    weatherSeverity: 'high',
    urgency: 'High',
    score: 84,
    reasonShort: 'High moisture sensitivity; assign morning slot tomorrow.',
    status: 'Queued',
    aiSummary:
      'High priority due to approaching 48-hour rain band and 8.0-acre sugarcane inter-row haulage requirement before soil saturation.',
    factors: {
      weather: { pct: 32, pts: 27, note: '76% chance of rain within 48 hours.' },
      crop: { pct: 26, pts: 22, note: 'Sugarcane ripening haulage window closing.' },
      area: { pct: 22, pts: 18, note: '8.0-acre plot near Mahindra 575 DI base.' },
      wait: { pct: 20, pts: 17, note: '9h queue wait time.' },
    },
    increasingFactors: [
      { label: 'Approaching rain front in 48h', pts: '+15 pts' },
      { label: 'Close proximity (4.5 km)', pts: '+10 pts' },
    ],
    decreasingFactors: [{ label: 'Secondary haulage task (non-harvest)', pts: '-4 pts' }],
  },
  {
    id: 'pq-3',
    rank: 3,
    farmer: 'Suresh Kulkarni',
    village: 'Maddur',
    machinery: 'Swaraj 744 FE Tractor',
    cropStage: 'Maize · Sowing',
    areaAcres: 6.2,
    weatherRisk: 'Moderate',
    weatherSeverity: 'moderate',
    urgency: 'High',
    score: 76,
    reasonShort: 'Sowing window closing; pair with nearby Pandavapura unit.',
    status: 'Queued',
    aiSummary:
      'Optimal soil moisture window for maize sowing over the next 36 hours; Swaraj 744 FE is positioned 7 km away.',
    factors: {
      weather: { pct: 26, pts: 20, note: 'Ideal post-shower moisture window.' },
      crop: { pct: 28, pts: 21, note: 'Maize sowing window optimal for 36h.' },
      area: { pct: 24, pts: 18, note: '6.2-acre leveled plot.' },
      wait: { pct: 22, pts: 17, note: '6h queue wait time.' },
    },
    increasingFactors: [
      { label: 'Optimal sowing moisture window', pts: '+12 pts' },
      { label: 'Standby tractor available nearby', pts: '+8 pts' },
    ],
    decreasingFactors: [{ label: 'Moderate weather risk', pts: '-6 pts' }],
  },
  {
    id: 'pq-4',
    rank: 4,
    farmer: 'Venkatesh Naidu',
    village: 'Pandavapura',
    machinery: 'Shaktiman 6ft Rotavator',
    cropStage: 'Ragi · Land Prep',
    areaAcres: 4.5,
    weatherRisk: 'Low',
    weatherSeverity: 'low',
    urgency: 'Medium',
    score: 61,
    reasonShort: 'Flexible land prep; schedule after high-risk harvests.',
    status: 'Scheduled',
    aiSummary:
      'Standard land preparation request with low weather sensitivity; scheduled into the 10:00 AM – 02:00 PM slot.',
    factors: {
      weather: { pct: 18, pts: 11, note: 'Clear skies expected for 72h.' },
      crop: { pct: 24, pts: 15, note: 'Pre-sowing land prep.' },
      area: { pct: 30, pts: 18, note: '4.5-acre plot.' },
      wait: { pct: 28, pts: 17, note: '4h queue wait time.' },
    },
    increasingFactors: [{ label: 'Short 3.2 km transit distance', pts: '+9 pts' }],
    decreasingFactors: [{ label: 'Low weather urgency', pts: '-8 pts' }],
  },
  {
    id: 'pq-5',
    rank: 5,
    farmer: 'Anand Rao',
    village: 'Nagamangala',
    machinery: 'VST Shakti Power Tiller',
    cropStage: 'Vegetables · Weeding',
    areaAcres: 2.0,
    weatherRisk: 'Clear',
    weatherSeverity: 'low',
    urgency: 'Low',
    score: 38,
    reasonShort: 'Low weather & crop urgency; defer to Jun 20 off-peak slot.',
    status: 'Deferred',
    aiSummary:
      'Routine inter-row weeding with clear 5-day forecast; deferred to off-peak capacity so harvesters remain unblocked.',
    factors: {
      weather: { pct: 12, pts: 5, note: 'Clear dry weather expected.' },
      crop: { pct: 20, pts: 8, note: 'Routine weeding.' },
      area: { pct: 34, pts: 13, note: '2.0-acre plot.' },
      wait: { pct: 34, pts: 12, note: '2h queue wait time.' },
    },
    increasingFactors: [{ label: 'Nearby 2.4 km tiller base', pts: '+6 pts' }],
    decreasingFactors: [{ label: 'Off-peak routine weeding', pts: '-12 pts' }],
  },
];

export const MASTER_SCHEDULE_LANES: ScheduleSlot[] = [
  {
    id: 'lane-1',
    equipmentId: 'mahindra-575-di',
    equipmentName: 'Mahindra 575 DI',
    category: 'Tractors',
    equipmentStatus: 'Active',
    bookings: [
      { id: 'b1', label: 'Ramesh G. (08:00–12:00)', startCol: 2, spanCols: 2, variant: 'primary' },
      { id: 'b2', label: 'Conflict: Suresh K.', startCol: 3, spanCols: 2, variant: 'conflict' },
    ],
  },
  {
    id: 'lane-2',
    equipmentId: 'swaraj-744-fe',
    equipmentName: 'Swaraj 744 FE',
    category: 'Tractors',
    equipmentStatus: 'Available',
    bookings: [
      { id: 'b3', label: 'Lakshmi D. (12:00–16:00)', startCol: 4, spanCols: 2, variant: 'success' },
    ],
  },
  {
    id: 'lane-3',
    equipmentId: 'combine-harvester-x9',
    equipmentName: 'Combine Harvester X9',
    category: 'Harvesters',
    equipmentStatus: 'Active',
    bookings: [
      {
        id: 'b4',
        label: 'Ramesh G. — Priority #1 (06:00–12:00)',
        startCol: 1,
        spanCols: 3,
        variant: 'primary',
      },
    ],
  },
  {
    id: 'lane-4',
    equipmentId: 'shaktiman-rotavator',
    equipmentName: 'Shaktiman 6ft Rotavator',
    category: 'Rotavators',
    equipmentStatus: 'Available',
    bookings: [
      {
        id: 'b5',
        label: 'Venkatesh N. (10:00–14:00)',
        startCol: 3,
        spanCols: 2,
        variant: 'accent',
      },
    ],
  },
];

export const INITIAL_CONFLICTS: ConflictItem[] = [
  {
    id: 'conf-1',
    equipment: 'Mahindra 575 DI (#TR-104)',
    timeWindow: '10:00 AM – 12:00 PM (2h Overlap)',
    farmerA: 'Ramesh Gowda (Score: 92)',
    farmerB: 'Suresh Kulkarni (Score: 76)',
    reason: 'Double-booked slot during peak pre-rain window at Mandya North.',
    severity: 'High',
    status: 'Unresolved',
    recommendedAction: 'Reassign Suresh Kulkarni to Swaraj 744 FE (#TR-208) at 10:30 AM.',
  },
  {
    id: 'conf-2',
    equipment: 'Combine Harvester X9 (#HV-02)',
    timeWindow: '01:00 PM – 02:00 PM (Transit Buffer)',
    farmerA: 'Ramesh Gowda (Maddur)',
    farmerB: 'Mahesh Hegde (Pandavapura)',
    reason: 'Insufficient 15-minute transit gap between fields 14 km apart.',
    severity: 'Medium',
    status: 'Unresolved',
    recommendedAction: 'Shift Mahesh Hegde start time by +45 minutes for safe road transit.',
  },
];

