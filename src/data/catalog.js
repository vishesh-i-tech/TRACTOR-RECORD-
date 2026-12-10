// FleetForge / Tractor Record — Complete Construction & Agricultural Equipment Domain Catalog

export const MACHINE_CATEGORIES = [
  {
    id: 'Tractor',
    label: 'Tractor',
    labelHi: 'ट्रैक्टर',
    group: 'Agriculture',
    meterUnit: 'Hours',
    fuelUnit: 'L/hr',
    defaultHp: '50 HP',
    defaultFuelCap: 65,
    defaultBurnRate: 4.5,
    defaultHourlyRate: 900,
    defaultServiceInterval: 250,
    image: '/images/fleet/tractor.jpg',
    specsHint: 'PTO & Hydraulic Hitch',
    presets: [
      { name: 'Mahindra 575 DI (Sarpanch)', hp: '50 HP', fuelCapacity: 65, burnRate: 4.5, hourlyRate: 900, defaultImplement: 'Rotavator (Shaktiman 7ft)', specs: '47 HP • 4-Cyl • 1600 kg Lift' },
      { name: 'Swaraj 855 FE Power Steering', hp: '52 HP', fuelCapacity: 60, burnRate: 4.8, hourlyRate: 950, defaultImplement: 'Laser Land Leveler', specs: '52 HP • 3-Cyl • Dual Clutch' },
      { name: 'John Deere 5050D GearPro', hp: '50 HP', fuelCapacity: 60, burnRate: 4.4, hourlyRate: 950, defaultImplement: 'Super Seeder (8ft)', specs: '50 HP • 12F+4R • Oil Immersed' },
      { name: 'Sonalika DI 745 III Sikander', hp: '50 HP', fuelCapacity: 55, burnRate: 4.2, hourlyRate: 850, defaultImplement: 'Cultivator (9-Tyne Heavy)', specs: '50 HP • 205 Nm Torque' }
    ]
  },
  {
    id: 'Backhoe Loader (JCB)',
    label: 'JCB / Backhoe',
    labelHi: 'जेसीबी / बैकहो',
    group: 'Construction',
    meterUnit: 'Hours',
    fuelUnit: 'L/hr',
    defaultHp: '76 HP',
    defaultFuelCap: 120,
    defaultBurnRate: 6.8,
    defaultHourlyRate: 1250,
    defaultServiceInterval: 500,
    image: '/images/fleet/jcb-backhoe.jpg',
    specsHint: '1.1 Cu.M Loader • 4.7m Dig Depth',
    presets: [
      { name: 'JCB 3DX Super EcoXcellence', hp: '76 HP', fuelCapacity: 128, burnRate: 6.8, hourlyRate: 1250, defaultImplement: 'Backhoe Trenching Bucket', specs: '56.7 kW • Bucket 1.1 Cu.M • Depth 4.77m' },
      { name: 'JCB 4DX Heavy Duty', hp: '92 HP', fuelCapacity: 140, burnRate: 7.8, hourlyRate: 1450, defaultImplement: 'Hydraulic Rock Breaker', specs: '68 kW • Bucket 1.2 Cu.M • 4WD' },
      { name: 'Tata Hitachi Shinrai Pro', hp: '74 HP', fuelCapacity: 120, burnRate: 6.5, hourlyRate: 1200, defaultImplement: 'Front Loader Shovel', specs: '55 kW • Max Dig 4.9m' },
      { name: 'CAT 424B2 Backhoe Loader', hp: '76 HP', fuelCapacity: 130, burnRate: 6.9, hourlyRate: 1300, defaultImplement: 'Backhoe Trenching Bucket', specs: '56 kW • 1.0 Cu.M • Heavy Boom' }
    ]
  },
  {
    id: 'Excavator (Poclain)',
    label: 'Excavator',
    labelHi: 'एक्सकेवेटर (पोकलेन)',
    group: 'Construction',
    meterUnit: 'Hours',
    fuelUnit: 'L/hr',
    defaultHp: '140 HP',
    defaultFuelCap: 320,
    defaultBurnRate: 14.5,
    defaultHourlyRate: 2400,
    defaultServiceInterval: 500,
    image: '/images/fleet/excavator.jpg',
    specsHint: '0.9-1.2 Cu.M Bucket • Crawler',
    presets: [
      { name: 'Tata Hitachi EX 200 Infra', hp: '133 HP', fuelCapacity: 340, burnRate: 15.0, hourlyRate: 2500, defaultImplement: 'GP Excavation Bucket (0.9 Cu.M)', specs: '20 Ton Class • Max Dig 6.6m' },
      { name: 'Sany SY80U Mini Excavator', hp: '73 HP', fuelCapacity: 130, burnRate: 6.2, hourlyRate: 1400, defaultImplement: 'Narrow Trenching Bucket', specs: '8.8 Ton • Zero Tail Swing' },
      { name: 'Hyundai R210 Smart Plus', hp: '140 HP', fuelCapacity: 340, burnRate: 14.8, hourlyRate: 2450, defaultImplement: 'Hydraulic Rock Breaker', specs: '21 Ton • Bucket 0.92 Cu.M' },
      { name: 'Komatsu PC200-8M0', hp: '148 HP', fuelCapacity: 400, burnRate: 15.5, hourlyRate: 2600, defaultImplement: 'GP Excavation Bucket (0.9 Cu.M)', specs: '20.5 Ton • 1.0 Cu.M Bucket' }
    ]
  },
  {
    id: 'Dump Truck / Tipper',
    label: 'Truck / Tipper',
    labelHi: 'ट्रक / डंपर टिपर',
    group: 'Construction',
    meterUnit: 'KM',
    fuelUnit: 'km/L',
    defaultHp: '250 HP',
    defaultFuelCap: 300,
    defaultBurnRate: 3.2,
    defaultHourlyRate: 950,
    defaultServiceInterval: 10000,
    image: '/images/fleet/dump-truck.jpg',
    specsHint: '16-28 Ton Payload • Hyva Tipper',
    presets: [
      { name: 'Tata Prima 2825.K Tipper', hp: '250 HP', fuelCapacity: 300, burnRate: 3.0, hourlyRate: 1100, defaultImplement: 'Soil / Murrum Hauling (16 Cu.M)', specs: '28 Ton GVW • 16 Cu.M Box Body' },
      { name: 'Ashok Leyland 2820 Tipper', hp: '200 HP', fuelCapacity: 280, burnRate: 3.4, hourlyRate: 950, defaultImplement: 'Aggregate / Gitti Tipping', specs: '28 Ton GVW • 14 Cu.M Rock Body' },
      { name: 'BharatBenz 2823C Hyva', hp: '241 HP', fuelCapacity: 260, burnRate: 3.2, hourlyRate: 1050, defaultImplement: 'Sand / Bajri Delivery', specs: '28 Ton • 9-Speed Heavy Gearbox' },
      { name: 'Tractor Hydraulic Trolley (Double Axle)', hp: 'Trailer', fuelCapacity: 0, burnRate: 0, hourlyRate: 650, defaultImplement: 'Hydraulic Tipping Trolley', specs: '10 Ton Capacity • Dual Hydraulic Ram' }
    ]
  },
  {
    id: 'Road Roller / Grader',
    label: 'Roller & Grader',
    labelHi: 'रोलर और ग्रेडर',
    group: 'Construction',
    meterUnit: 'Hours',
    fuelUnit: 'L/hr',
    defaultHp: '110 HP',
    defaultFuelCap: 210,
    defaultBurnRate: 9.5,
    defaultHourlyRate: 1650,
    defaultServiceInterval: 500,
    image: '/images/fleet/roller.jpg',
    specsHint: '11 Ton Drum • Highway Compaction',
    presets: [
      { name: 'Hamm 311 Soil Compactor', hp: '100 HP', fuelCapacity: 200, burnRate: 9.2, hourlyRate: 1600, defaultImplement: 'Vibratory Soil Compaction Drum', specs: '11 Ton • 2140mm Drum Width' },
      { name: 'JCB VMT 860 Tandem Roller', hp: '84 HP', fuelCapacity: 160, burnRate: 7.5, hourlyRate: 1450, defaultImplement: 'Asphalt Tandem Drum', specs: '9 Ton • Dual Vibration' },
      { name: 'CAT 120K2 Motor Grader', hp: '145 HP', fuelCapacity: 300, burnRate: 13.5, hourlyRate: 2600, defaultImplement: '12ft Moldboard Grading Blade', specs: '145 HP • 3.7m Blade • Ripper' }
    ]
  },
  {
    id: 'Crane / Loader',
    label: 'Crane & Loader',
    labelHi: 'क्रेन और लोडर',
    group: 'Construction',
    meterUnit: 'Hours',
    fuelUnit: 'L/hr',
    defaultHp: '75 HP',
    defaultFuelCap: 140,
    defaultBurnRate: 6.5,
    defaultHourlyRate: 1750,
    defaultServiceInterval: 500,
    image: '/images/fleet/crane-loader.jpg',
    specsHint: '15 Ton Lift / Skid Steer Loader',
    presets: [
      { name: 'Escorts Hydra 15T Pick & Carry', hp: '50 HP', fuelCapacity: 75, burnRate: 4.5, hourlyRate: 1600, defaultImplement: '15T Telescopic Boom Hook', specs: '15 Ton Max Lift • 18m Boom' },
      { name: 'ACE F150 NextGen Crane', hp: '74 HP', fuelCapacity: 110, burnRate: 5.5, hourlyRate: 1850, defaultImplement: 'Heavy Erection Boom', specs: '15 Ton • 4-Part Boom' },
      { name: 'JCB 432ZX Wheel Loader', hp: '142 HP', fuelCapacity: 230, burnRate: 11.5, hourlyRate: 2100, defaultImplement: '3.1 Cu.M Bulk Bucket', specs: '3.1 Cu.M Bucket • Crusher Loading' },
      { name: 'Bobcat S450 Skid Steer', hp: '49 HP', fuelCapacity: 54, burnRate: 4.2, hourlyRate: 1150, defaultImplement: 'Skid Steer Sweep / Bucket', specs: '51 kW • Compact Site Loader' }
    ]
  },
  {
    id: 'Harvester',
    label: 'Harvester',
    labelHi: 'हार्वेस्टर कंबाइन',
    group: 'Agriculture',
    meterUnit: 'Hours',
    fuelUnit: 'L/hr',
    defaultHp: '101 HP',
    defaultFuelCap: 160,
    defaultBurnRate: 11.0,
    defaultHourlyRate: 2200,
    defaultServiceInterval: 250,
    image: '/images/fleet/harvester.jpg',
    specsHint: '14ft Cutter Bar • Multi-Crop',
    presets: [
      { name: 'Preet 987 Combine Harvester', hp: '101 HP', fuelCapacity: 180, burnRate: 11.2, hourlyRate: 2200, defaultImplement: 'Paddy / Wheat 14ft Cutter Bar', specs: '101 HP • 5 Straw Walkers' },
      { name: 'Kartar 4000 Deluxe Harvester', hp: '101 HP', fuelCapacity: 175, burnRate: 10.8, hourlyRate: 2150, defaultImplement: 'Multi-Crop Threshing Drum', specs: '101 HP • Heavy Chassis' }
    ]
  },
  {
    id: 'Construction Equipment',
    label: 'Mixers & Dozers',
    labelHi: 'मिक्सर व अन्य मशीन',
    group: 'Construction',
    meterUnit: 'Hours',
    fuelUnit: 'L/hr',
    defaultHp: '160 HP',
    defaultFuelCap: 220,
    defaultBurnRate: 10.5,
    defaultHourlyRate: 1900,
    defaultServiceInterval: 500,
    image: '/images/fleet/crane-loader.jpg',
    specsHint: 'Concrete / Dozing / Drilling',
    presets: [
      { name: 'Schwing Stetter 6 Cu.M Transit Mixer', hp: '230 HP', fuelCapacity: 250, burnRate: 9.0, hourlyRate: 1800, defaultImplement: 'RMC Concrete Drum (6 Cu.M)', specs: '6 Cu.M Drum • Hydrostatic Drive' },
      { name: 'Ajax Argo 4000 Self-Loading Mixer', hp: '112 HP', fuelCapacity: 150, burnRate: 8.5, hourlyRate: 2100, defaultImplement: 'Self-Batching Concrete Drum (4 Cu.M)', specs: '4 Cu.M Output • Weigh Batcher' },
      { name: 'BEML BD50 Crawler Bulldozer', hp: '110 HP', fuelCapacity: 240, burnRate: 12.0, hourlyRate: 2200, defaultImplement: 'Angle Dozer Blade + Ripper', specs: '11.5 Ton • Earth Levelling' }
    ]
  }
];

export const IMPLEMENTS_BY_CATEGORY = {
  'Tractor': [
    'Rotavator (Shaktiman 7ft)',
    'Super Seeder (Fieldking 8ft)',
    'Laser Land Leveler',
    'Cultivator (9-Tyne Heavy)',
    'Disc Harrow (16-Disc)',
    'MB Plough (2-Bottom)',
    'Seed Cum Fertilizer Drill',
    'Straw Reaper / Bhusa Machine',
    'Hydraulic Trolley',
    'Water Tanker (4000L)'
  ],
  'Backhoe Loader (JCB)': [
    'Backhoe Trenching Bucket',
    'Front Loader Shovel (1.1 Cu.M)',
    'Hydraulic Rock Breaker (Hammer)',
    'Earth Auger / Pole Digger',
    'Ditch Cleaning Wide Bucket',
    'Foundation Excavation Bucket'
  ],
  'Excavator (Poclain)': [
    'GP Excavation Bucket (0.9 Cu.M)',
    'Hydraulic Rock Breaker',
    'Narrow Trenching Bucket',
    'Heavy Ripper Tooth',
    'Vibro Plate Compactor',
    'Clamshell / Grapple Attachment'
  ],
  'Dump Truck / Tipper': [
    'Soil / Murrum Hauling',
    'Sand / Bajri Delivery',
    'Aggregate / Gitti Tipping',
    'Crushed Stone / Boulder Haul',
    'Asphalt / WMM Road Material',
    'Grain / Mandi Transport',
    'Hydraulic Tipping Trolley'
  ],
  'Road Roller / Grader': [
    'Vibratory Soil Compaction Drum',
    'Asphalt Tandem Drum',
    '12ft Moldboard Grading Blade',
    'Scarifier / Ripper Attachment'
  ],
  'Crane / Loader': [
    '15T Telescopic Boom Hook',
    'Heavy Erection / Girder Shift',
    '3.1 Cu.M Bulk Bucket',
    'Pallet Forklift Attachment',
    'Skid Steer Sweep / Bucket'
  ],
  'Harvester': [
    'Paddy / Wheat 14ft Cutter Bar',
    'Multi-Crop Threshing Drum',
    'Maize / Corn Header'
  ],
  'Construction Equipment': [
    'RMC Concrete Drum (6 Cu.M)',
    'Self-Batching Concrete Drum (4 Cu.M)',
    'Angle Dozer Blade + Ripper',
    'Borewell / Pile Rig Attachment',
    'Custom Attachment'
  ]
};

export const ALL_IMPLEMENTS = Array.from(
  new Set(Object.values(IMPLEMENTS_BY_CATEGORY).flat().concat(['Custom Attachment']))
);

export const BILLING_UNITS = [
  { id: 'Per Hour', label: 'Per Hour', unitLabel: 'hrs', defaultRate: 1100 },
  { id: 'Per Acre', label: 'Per Acre', unitLabel: 'acres', defaultRate: 1400 },
  { id: 'Per Bigha', label: 'Per Bigha', unitLabel: 'bigha', defaultRate: 950 },
  { id: 'Per Trip', label: 'Per Trip', unitLabel: 'trips', defaultRate: 850 },
  { id: 'Per Cu.M / Brass', label: 'Per Cu.M / Brass', unitLabel: 'cu.m', defaultRate: 420 },
  { id: 'Per Ton', label: 'Per Ton', unitLabel: 'tons', defaultRate: 320 },
  { id: 'Per KM', label: 'Per KM', unitLabel: 'km', defaultRate: 48 },
  { id: 'Per Shift', label: 'Per Shift (8hr)', unitLabel: 'shifts', defaultRate: 8500 },
  { id: 'Flat Rate', label: 'Flat Rate', unitLabel: 'fixed', defaultRate: 3500 }
];

export function getUnitSuffix(billingType) {
  const found = BILLING_UNITS.find(b => b.id === billingType);
  return found ? found.unitLabel : 'units';
}

export function getCategoryMeta(categoryId) {
  return MACHINE_CATEGORIES.find(c => c.id === categoryId) || MACHINE_CATEGORIES[0];
}

export function getMachineImage(categoryOrName = '') {
  const lower = String(categoryOrName).toLowerCase();
  if (lower.includes('excavator') || lower.includes('poclain') || lower.includes('hitachi') || lower.includes('sany') || lower.includes('komatsu')) {
    return '/images/fleet/excavator.jpg';
  }
  if (lower.includes('jcb') || lower.includes('backhoe') || lower.includes('3dx') || lower.includes('4dx')) {
    return '/images/fleet/jcb-backhoe.jpg';
  }
  if (lower.includes('truck') || lower.includes('tipper') || lower.includes('dumper') || lower.includes('hyva') || lower.includes('prima') || lower.includes('trolley')) {
    return '/images/fleet/dump-truck.jpg';
  }
  if (lower.includes('roller') || lower.includes('compactor') || lower.includes('grader') || lower.includes('hamm')) {
    return '/images/fleet/roller.jpg';
  }
  if (lower.includes('crane') || lower.includes('hydra') || lower.includes('loader') || lower.includes('bobcat') || lower.includes('mixer') || lower.includes('dozer')) {
    return '/images/fleet/crane-loader.jpg';
  }
  if (lower.includes('harvester') || lower.includes('combine') || lower.includes('preet') || lower.includes('kartar')) {
    return '/images/fleet/harvester.jpg';
  }
  return '/images/fleet/tractor.jpg';
}

export const INITIAL_MACHINES = [];
export const INITIAL_CUSTOMERS = [];
export const INITIAL_DRIVERS = [];
export const INITIAL_JOBS = [];
export const INITIAL_DIESEL_LOGS = [];

// Optional starter dataset (only inserted when user explicitly clicks "Load Sample Construction & Agri Fleet")
export const STARTER_DEMO_DATASET = {
  customers: [
    {
      id: 'c-demo-1',
      name: 'Ramesh Patel',
      customerType: 'Farmer',
      village: 'Pipariya Kalan',
      phone: '9826144102',
      gstin: '',
      trustScore: 94,
      creditLimit: 60000,
      totalBilled: 38500,
      totalPaid: 24000,
      balance: 14500,
      mandiDay: 'Monday',
      barterPaid: '4 Quintals Wheat (₹9,200)',
      lastJobDate: 'Dec 09, 2026',
      history: [
        { date: 'Dec 09, 2026', implement: 'Rotavator (Shaktiman 7ft)', units: '6.5 acres', amount: 9100, status: 'Credit' },
        { date: 'Dec 05, 2026', implement: 'Payment (Barter) [4 Quintals Wheat]', units: '-', amount: -9200, status: 'Paid' }
      ]
    },
    {
      id: 'c-demo-2',
      name: 'Shree Infra & Highway Builders',
      customerType: 'Contractor / Site',
      village: 'NH-45 Bypass Package-II',
      phone: '9893011984',
      gstin: '23AABCS1429B1Z5',
      trustScore: 91,
      creditLimit: 250000,
      totalBilled: 142000,
      totalPaid: 95000,
      balance: 47000,
      mandiDay: 'Friday',
      barterPaid: 'None',
      lastJobDate: 'Dec 10, 2026',
      history: [
        { date: 'Dec 10, 2026', implement: 'GP Excavation Bucket (0.9 Cu.M)', units: '18 hrs', amount: 45000, status: 'Credit' },
        { date: 'Dec 08, 2026', implement: 'Soil / Murrum Hauling', units: '24 trips', amount: 26400, status: 'Credit' }
      ]
    },
    {
      id: 'c-demo-3',
      name: 'Vikram Construction Co.',
      customerType: 'Contractor / Site',
      village: 'Narmada Canal Expansion',
      phone: '9425088291',
      gstin: '23AAACV8821K1Z2',
      trustScore: 64,
      creditLimit: 80000,
      totalBilled: 96000,
      totalPaid: 25000,
      balance: 71000,
      mandiDay: 'Saturday',
      barterPaid: 'None',
      lastJobDate: 'Dec 07, 2026',
      history: [
        { date: 'Dec 07, 2026', implement: 'Hydraulic Rock Breaker (Hammer)', units: '12 hrs', amount: 21600, status: 'Credit' }
      ]
    },
    {
      id: 'c-demo-4',
      name: 'Harpreet Singh Dhillon',
      customerType: 'Farmer',
      village: 'Rampur Farm',
      phone: '9131277410',
      gstin: '',
      trustScore: 98,
      creditLimit: 100000,
      totalBilled: 54000,
      totalPaid: 54000,
      balance: 0,
      mandiDay: 'Thursday',
      barterPaid: 'None',
      lastJobDate: 'Dec 08, 2026',
      history: [
        { date: 'Dec 08, 2026', implement: 'Laser Land Leveler', units: '8 hrs', amount: 8800, status: 'Paid' }
      ]
    }
  ],
  drivers: [
    {
      id: 'drv-demo-1',
      name: 'Ramvilas Yadav',
      phone: '9826511209',
      licenseNo: 'MP04-2019-004128',
      machineSpecialty: 'JCB / Excavator Operator',
      assignedMachine: 'JCB 3DX Super EcoXcellence',
      dailyBhatta: 500,
      overtimeRate: 90,
      shiftStatus: 'On Site',
      bhattaBalance: 4500,
      advanceTaken: 1000,
      daysWorked: 11
    },
    {
      id: 'drv-demo-2',
      name: 'Sukhwinder Singh',
      phone: '9893422190',
      licenseNo: 'PB10-2020-018392',
      machineSpecialty: 'Tractor & Harvester Operator',
      assignedMachine: 'Mahindra 575 DI (Sarpanch)',
      dailyBhatta: 350,
      overtimeRate: 65,
      shiftStatus: 'On Site',
      bhattaBalance: 3150,
      advanceTaken: 500,
      daysWorked: 10
    },
    {
      id: 'drv-demo-3',
      name: 'Raju Kushwaha',
      phone: '9425677102',
      licenseNo: 'MP05-2018-092341',
      machineSpecialty: 'Heavy Tipper & Crane Driver',
      assignedMachine: 'Tata Prima 2825.K Tipper',
      dailyBhatta: 550,
      overtimeRate: 100,
      shiftStatus: 'On Trip',
      bhattaBalance: 5500,
      advanceTaken: 1500,
      daysWorked: 12
    }
  ],
  machines: [
    {
      id: 'm-demo-1',
      name: 'JCB 3DX Super EcoXcellence',
      category: 'Backhoe Loader (JCB)',
      regNo: 'MP-04-JK-9912',
      hp: '76 HP',
      meterUnit: 'Hours',
      assignedDriver: 'Ramvilas Yadav',
      currentMeter: 4128.4,
      fuelCapacity: 128,
      fuelLevel: 84,
      activeImplement: 'Backhoe Trenching Bucket',
      status: 'Active',
      serviceHoursLeft: 18,
      serviceInterval: 500,
      dailyHours: 8.5,
      hourlyBurnRate: 6.9,
      expectedBurnRate: 6.8,
      hourlyRate: 1250,
      purchaseCost: 3450000,
      rcExpiry: '2029-06-11',
      insuranceExpiry: '2026-12-28',
      pucExpiry: '2027-02-15',
      fitnessExpiry: '2027-09-22',
      permitExpiry: '2027-09-22'
    },
    {
      id: 'm-demo-2',
      name: 'Tata Hitachi EX 200 Infra',
      category: 'Excavator (Poclain)',
      regNo: 'MP-04-EX-2004',
      hp: '133 HP',
      meterUnit: 'Hours',
      assignedDriver: 'Ramvilas Yadav',
      currentMeter: 2840.0,
      fuelCapacity: 340,
      fuelLevel: 215,
      activeImplement: 'GP Excavation Bucket (0.9 Cu.M)',
      status: 'Active',
      serviceHoursLeft: 112,
      serviceInterval: 500,
      dailyHours: 9.0,
      hourlyBurnRate: 14.8,
      expectedBurnRate: 15.0,
      hourlyRate: 2500,
      purchaseCost: 5800000,
      rcExpiry: '2030-03-10',
      insuranceExpiry: '2027-04-18',
      pucExpiry: '2027-01-20',
      fitnessExpiry: '2028-03-10',
      permitExpiry: '2028-03-10'
    },
    {
      id: 'm-demo-3',
      name: 'Tata Prima 2825.K Tipper',
      category: 'Dump Truck / Tipper',
      regNo: 'MP-04-TR-7745',
      hp: '250 HP',
      meterUnit: 'KM',
      assignedDriver: 'Raju Kushwaha',
      currentMeter: 48250,
      fuelCapacity: 300,
      fuelLevel: 190,
      activeImplement: 'Soil / Murrum Hauling',
      status: 'Active',
      serviceHoursLeft: 1450,
      serviceInterval: 10000,
      dailyHours: 7.5,
      hourlyBurnRate: 3.1,
      expectedBurnRate: 3.0,
      hourlyRate: 1100,
      purchaseCost: 4200000,
      rcExpiry: '2031-01-15',
      insuranceExpiry: '2027-05-12',
      pucExpiry: '2026-12-20',
      fitnessExpiry: '2027-08-19',
      permitExpiry: '2027-08-19'
    },
    {
      id: 'm-demo-4',
      name: 'Mahindra 575 DI (Sarpanch)',
      category: 'Tractor',
      regNo: 'MP-04-AB-4892',
      hp: '50 HP',
      meterUnit: 'Hours',
      assignedDriver: 'Sukhwinder Singh',
      currentMeter: 1842.5,
      fuelCapacity: 65,
      fuelLevel: 48,
      activeImplement: 'Rotavator (Shaktiman 7ft)',
      status: 'Active',
      serviceHoursLeft: 64,
      serviceInterval: 250,
      dailyHours: 6.5,
      hourlyBurnRate: 4.5,
      expectedBurnRate: 4.5,
      hourlyRate: 900,
      purchaseCost: 820000,
      rcExpiry: '2030-08-14',
      insuranceExpiry: '2027-03-18',
      pucExpiry: '2027-02-10',
      fitnessExpiry: '2028-05-12',
      permitExpiry: '2030-08-14'
    },
    {
      id: 'm-demo-5',
      name: 'Hamm 311 Soil Compactor',
      category: 'Road Roller / Grader',
      regNo: 'MP-04-RL-5518',
      hp: '100 HP',
      meterUnit: 'Hours',
      assignedDriver: 'Self / Owner Operated',
      currentMeter: 1210.0,
      fuelCapacity: 200,
      fuelLevel: 95,
      activeImplement: 'Vibratory Soil Compaction Drum',
      status: 'Idle',
      serviceHoursLeft: -6,
      serviceInterval: 500,
      dailyHours: 0,
      hourlyBurnRate: 9.8,
      expectedBurnRate: 9.2,
      hourlyRate: 1600,
      purchaseCost: 2900000,
      rcExpiry: '2029-09-01',
      insuranceExpiry: '2026-12-05',
      pucExpiry: '2027-01-12',
      fitnessExpiry: '2027-11-20',
      permitExpiry: '2027-11-20'
    }
  ],
  jobs: [
    {
      id: 'job-demo-101',
      date: 'Dec 10, 2026',
      time: '02:30 PM',
      customer: 'Shree Infra & Highway Builders',
      customerId: 'c-demo-2',
      machine: 'Tata Hitachi EX 200 Infra',
      machineId: 'm-demo-2',
      driver: 'Ramvilas Yadav',
      implement: 'GP Excavation Bucket (0.9 Cu.M)',
      billingType: 'Per Hour',
      rate: 2500,
      units: 9.0,
      advancePaid: 10000,
      totalAmount: 22500,
      startMeter: 2831.0,
      endMeter: 2840.0,
      fieldLocation: 'NH-45 Bypass Cut-Slope Chainage 14+200',
      challanNo: 'CH-4092',
      gpsVerified: true,
      gpsCoords: '22.7533° N, 78.3582° E',
      hasPhotoProof: true,
      isPaid: false,
      signatureVerified: true
    },
    {
      id: 'job-demo-102',
      date: 'Dec 10, 2026',
      time: '11:15 AM',
      customer: 'Shree Infra & Highway Builders',
      customerId: 'c-demo-2',
      machine: 'Tata Prima 2825.K Tipper',
      machineId: 'm-demo-3',
      driver: 'Raju Kushwaha',
      implement: 'Soil / Murrum Hauling',
      billingType: 'Per Trip',
      rate: 1100,
      units: 14,
      advancePaid: 0,
      totalAmount: 15400,
      startMeter: 48120,
      endMeter: 48250,
      fieldLocation: 'Quarry Pit-3 to Embankment Zone B',
      challanNo: 'TR-8821',
      gpsVerified: true,
      gpsCoords: '22.7418° N, 78.3791° E',
      hasPhotoProof: true,
      isPaid: false,
      signatureVerified: true
    },
    {
      id: 'job-demo-103',
      date: 'Dec 09, 2026',
      time: '04:45 PM',
      customer: 'Vikram Construction Co.',
      customerId: 'c-demo-3',
      machine: 'JCB 3DX Super EcoXcellence',
      machineId: 'm-demo-1',
      driver: 'Ramvilas Yadav',
      implement: 'Hydraulic Rock Breaker (Hammer)',
      billingType: 'Per Hour',
      rate: 1800,
      units: 8.5,
      advancePaid: 0,
      totalAmount: 15300,
      startMeter: 4119.9,
      endMeter: 4128.4,
      fieldLocation: 'Narmada Canal Expansion Trenching',
      challanNo: 'JB-1104',
      gpsVerified: true,
      gpsCoords: '22.7118° N, 78.3991° E',
      hasPhotoProof: true,
      isPaid: false,
      signatureVerified: true
    },
    {
      id: 'job-demo-104',
      date: 'Dec 09, 2026',
      time: '09:30 AM',
      customer: 'Ramesh Patel',
      customerId: 'c-demo-1',
      machine: 'Mahindra 575 DI (Sarpanch)',
      machineId: 'm-demo-4',
      driver: 'Sukhwinder Singh',
      implement: 'Rotavator (Shaktiman 7ft)',
      billingType: 'Per Acre',
      rate: 1400,
      units: 6.5,
      advancePaid: 2000,
      totalAmount: 9100,
      startMeter: 1836.0,
      endMeter: 1842.5,
      fieldLocation: 'Pipariya Kalan West Plot #42',
      challanNo: 'AG-219',
      gpsVerified: true,
      gpsCoords: '22.7601° N, 78.3412° E',
      hasPhotoProof: true,
      isPaid: false,
      signatureVerified: true
    }
  ],
  dieselLogs: [
    {
      id: 'dsl-demo-1',
      date: 'Dec 10, 2026',
      machine: 'Tata Hitachi EX 200 Infra',
      machineId: 'm-demo-2',
      liters: 135,
      pricePerLiter: 94.5,
      totalCost: 12758,
      pumpName: 'IOCL Highway Bulk Bunk, NH-45',
      meterReadingAtFill: 2840.0,
      deltaUnits: 9.0,
      actualBurnRate: 15.0,
      receiptPhoto: 'pump-slip-401.jpg',
      consumptionStatus: 'Normal (15.0 L/hr vs 15.0 L/hr)',
      anomalyAlert: false
    },
    {
      id: 'dsl-demo-2',
      date: 'Dec 09, 2026',
      machine: 'JCB 3DX Super EcoXcellence',
      machineId: 'm-demo-1',
      liters: 60,
      pricePerLiter: 94.5,
      totalCost: 5670,
      pumpName: 'Bharat Petroleum Site Bowser',
      meterReadingAtFill: 4128.4,
      deltaUnits: 8.5,
      actualBurnRate: 7.1,
      receiptPhoto: 'pump-slip-398.jpg',
      consumptionStatus: 'Normal (7.1 L/hr vs 6.8 L/hr)',
      anomalyAlert: false
    },
    {
      id: 'dsl-demo-3',
      date: 'Dec 08, 2026',
      machine: 'Hamm 311 Soil Compactor',
      machineId: 'm-demo-5',
      liters: 85,
      pricePerLiter: 94.5,
      totalCost: 8033,
      pumpName: 'HPCL Kisan Seva Kendra',
      meterReadingAtFill: 1210.0,
      deltaUnits: 5.0,
      actualBurnRate: 17.0,
      receiptPhoto: 'pump-slip-391.jpg',
      consumptionStatus: 'Anomaly (17.0 L/hr vs 9.2 L/hr benchmark) - Siphon/Leak Alert',
      anomalyAlert: true
    }
  ],
  maintenanceLogs: [
    {
      id: 'mnt-demo-1',
      date: 'Dec 07, 2026',
      machineId: 'm-demo-1',
      machineName: 'JCB 3DX Super EcoXcellence',
      category: 'Hydraulic Hose & Bucket Teeth',
      description: 'Replaced 2 high-pressure boom hydraulic hoses & 4 JCB bucket teeth',
      partsCost: 6800,
      laborCost: 1400,
      totalCost: 8200,
      meterAtService: 4110.0,
      resetServiceCounter: false,
      vendorName: 'Sharma Earthmovers Spares, Hoshangabad'
    },
    {
      id: 'mnt-demo-2',
      date: 'Dec 04, 2026',
      machineId: 'm-demo-4',
      machineName: 'Mahindra 575 DI (Sarpanch)',
      category: '250-Hr Engine Oil & Filter Service',
      description: '15W40 Diesel Engine Oil, primary & secondary fuel filters, rotavator blade check',
      partsCost: 3400,
      laborCost: 600,
      totalCost: 4000,
      meterAtService: 1780.0,
      resetServiceCounter: true,
      vendorName: 'Kisan Agro Spares'
    }
  ],
  bookings: [
    {
      id: 'bk-demo-1',
      date: '2026-12-12',
      timeSlot: 'Full Day (08:00 - 18:00)',
      machineId: 'm-demo-2',
      machineName: 'Tata Hitachi EX 200 Infra',
      customerId: 'c-demo-2',
      customerName: 'Shree Infra & Highway Builders',
      driverName: 'Ramvilas Yadav',
      implement: 'GP Excavation Bucket (0.9 Cu.M)',
      siteLocation: 'NH-45 Culvert Excavation Km 16',
      estimatedUnits: 10,
      billingType: 'Per Hour',
      estimatedAmount: 25000,
      status: 'Confirmed',
      weatherNote: 'Clear Sky'
    },
    {
      id: 'bk-demo-2',
      date: '2026-12-12',
      timeSlot: 'Morning (07:00 - 13:00)',
      machineId: 'm-demo-4',
      machineName: 'Mahindra 575 DI (Sarpanch)',
      customerId: 'c-demo-4',
      customerName: 'Harpreet Singh Dhillon',
      driverName: 'Sukhwinder Singh',
      implement: 'Super Seeder (Fieldking 8ft)',
      siteLocation: 'Rampur North Plot #11',
      estimatedUnits: 6,
      billingType: 'Per Acre',
      estimatedAmount: 8400,
      status: 'Scheduled',
      weatherNote: 'Clear Sky'
    }
  ]
};
