import castBronzeImg from '../assets/cast-bronze.webp';
import flutedWalnutImg from '../assets/fluted-walnut.webp';
import rawTravertineImg from '../assets/raw-travertine.webp';
import honedAluminumImg from '../assets/honed-aluminum.webp';

export interface FrequencyBand {
  id: 'sub' | 'vocal' | 'air';
  index: string;
  freqLabel: string;
  hz: number;
  title: string;
  subtitle: string;
  wavelength: string;
  dispersion: string;
  decay: string;
  massSpec: string;
  accentHex: string;
  accentLabel: string;
  description: string;
  engineeringNote: string;
  /** Polar radius samples (36 angles, 0..350deg, 0deg = front axis facing up) */
  polarRadii: number[];
}

export const FREQUENCY_BANDS: FrequencyBand[] = [
  {
    id: 'sub',
    index: '01',
    freqLabel: '20 Hz',
    hz: 20,
    title: 'Sub-Bass Foundation',
    subtitle: 'Omnidirectional Structural Pressure',
    wavelength: '17.15 m',
    dispersion: '360° Sphere',
    decay: '0.42 s RT60',
    massSpec: '148 mm Limestone Wall',
    accentHex: '#C2593F',
    accentLabel: 'TERRACOTTA — LOW PRESSURE',
    description:
      'At twenty cycles per second, sound ceases to travel solely to the ear and becomes architectural pressure. Each monolith is floor-coupled directly into poured slab foundations to eliminate parasitic cabinet shear.',
    engineeringNote:
      'Dual opposed long-throw drivers cancel mechanical reaction force to -48 dB prior to room excitation.',
    // Nearly omnidirectional gentle oval pressure field
    polarRadii: Array.from({ length: 72 }, (_, i) => {
      const a = (i / 72) * Math.PI * 2;
      return 0.88 + 0.08 * Math.cos(a) - 0.04 * Math.cos(2 * a);
    }),
  },
  {
    id: 'vocal',
    index: '02',
    freqLabel: '1 kHz',
    hz: 1000,
    title: 'Vocal Presence',
    subtitle: 'Cardioid Controlled Dispersion',
    wavelength: '34.3 cm',
    dispersion: '110° Horizontal',
    decay: '0.26 s RT60',
    massSpec: 'Fluted Walnut Array',
    accentHex: '#3D5A4C',
    accentLabel: 'VERDIGRIS — MID PRESENCE',
    description:
      'The human auditory cortex resolves timber, breath, and spatial intimacy within the central midrange octave. Passive acoustic louvers shape a disciplined cardioid front lobe while attenuating rear wall bounce.',
    engineeringNote:
      'Phase-aligned acoustic delay slots maintain ±0.4 dB tonal linearity across 55 degrees off-axis seating.',
    // Classic clean cardioid dispersion facing forward (angle = 0)
    polarRadii: Array.from({ length: 72 }, (_, i) => {
      const a = (i / 72) * Math.PI * 2;
      const card = 0.56 + 0.42 * Math.cos(a);
      return Math.max(0.14, card);
    }),
  },
  {
    id: 'air',
    index: '03',
    freqLabel: '20 kHz',
    hz: 20000,
    title: 'Harmonic Air',
    subtitle: 'Micro-Perforated Aperture Waveguide',
    wavelength: '1.71 cm',
    dispersion: '48° Focused Axis',
    decay: '0.14 s RT60',
    massSpec: '±0.02 mm Honed Aluminum',
    accentHex: '#F4F3EF',
    accentLabel: 'PURE CHALK — HIGH AIR',
    description:
      'Upper harmonic overtones carry the illusion of room scale and tactile silence between notes. Bead-blasted concentric perforations eliminate high-frequency diffraction ridges across the anodized aluminum baffle.',
    engineeringNote:
      'Zero-mass ribbon diaphragm settles within 0.08 milliseconds—faster than ambient barometric micro-drift.',
    // Hyper-directional tight front petal with crisp side nulls
    polarRadii: Array.from({ length: 72 }, (_, i) => {
      const a = (i / 72) * Math.PI * 2;
      const cosA = Math.cos(a);
      const frontLobe = cosA > 0 ? Math.pow(cosA, 3.2) * 0.96 : 0.0;
      const sidePetals = 0.16 * Math.pow(Math.abs(Math.sin(a * 2)), 2.5);
      const rearNull = cosA < 0 ? 0.09 * Math.pow(Math.abs(cosA), 4) : 0.0;
      return Math.max(0.06, frontLobe + sidePetals + rearNull);
    }),
  },
];

export interface MaterialSpecimen {
  id: string;
  index: string;
  name: string;
  origin: string;
  finish: string;
  image: string;
  absorption: string;
  density: string;
  bandRole: string;
  tolerance: string;
  accent: string;
  summary: string;
  curatorNote: string;
  /** Octave absorption values for 125Hz, 250Hz, 500Hz, 1kHz, 2kHz, 4kHz */
  absorptionCurve: number[];
}

export const MATERIALS: MaterialSpecimen[] = [
  {
    id: 'bronze',
    index: '01',
    name: 'Cast Bronze',
    origin: 'Bell Foundry · Basel, CH',
    finish: 'Sand-Cast Oxidized Verdigris Patina',
    image: castBronzeImg,
    absorption: 'αw 0.12',
    density: '8,730 kg/m³',
    bandRole: 'Structural Mass & Plinth Isolation',
    tolerance: '±0.08 mm',
    accent: '#3D5A4C',
    summary:
      'Gravity-poured in green-sand moulds and hand-oxidized over six weeks until mineral verdigris settles naturally into microscopic surface pits.',
    curatorNote:
      'Each baffle develops a singular chromatic patina over decades of ambient humidity, recording the quiet life of its listening room.',
    absorptionCurve: [0.04, 0.06, 0.09, 0.12, 0.14, 0.11],
  },
  {
    id: 'walnut',
    index: '02',
    name: 'Fluted American Walnut',
    origin: 'Kiln Reserve · Vermont, US',
    finish: 'Quarter-Sawn · Hand-Rubbed Tung Oil',
    image: flutedWalnutImg,
    absorption: 'αw 0.58',
    density: '640 kg/m³',
    bandRole: 'Midrange Helmholtz Diffusion',
    tolerance: '±0.15 mm',
    accent: '#C2593F',
    summary:
      'Deep cylindrical vertical reeds milled along matched heartwood planks scatter midrange reflections gently while preserving natural tonal warmth.',
    curatorNote:
      'Air-seasoned for thirty-six months prior to milling so acoustic damping remains uniform across seasonal climate swings.',
    absorptionCurve: [0.22, 0.44, 0.68, 0.62, 0.51, 0.42],
  },
  {
    id: 'travertine',
    index: '03',
    name: 'Raw Travertine',
    origin: 'Tivoli Quarry · Lazio, IT',
    finish: 'Unfilled Honed Vein-Cut Slab',
    image: rawTravertineImg,
    absorption: 'αw 0.24',
    density: '2,480 kg/m³',
    bandRole: 'Monolith Shell & Cavity Scattering',
    tolerance: '±0.30 mm',
    accent: '#3D5A4C',
    summary:
      'Extracted parallel to ancient sedimentary bedding planes. Unfilled geological cavities act as irregular micro-scale acoustic diffusers.',
    curatorNote:
      'No synthetic resin fills the pores; silence enters the stone itself rather than reflecting harshly off a sealed lacquer surface.',
    absorptionCurve: [0.08, 0.12, 0.19, 0.25, 0.28, 0.31],
  },
  {
    id: 'aluminum',
    index: '04',
    name: 'Honed Aluminum',
    origin: 'Precision Mill · Nagano, JP',
    finish: 'Glass-Bead Blasted Clear Anodized',
    image: honedAluminumImg,
    absorption: 'αw 0.71',
    density: '2,700 kg/m³',
    bandRole: 'High-Frequency Aperture Waveguide',
    tolerance: '±0.02 mm',
    accent: '#C2593F',
    summary:
      'CNC-perforated concentric waveguide plates tuned with chamfered micro-apertures backed by recycled raw wool felt acoustic blankets.',
    curatorNote:
      'Zero glare under gallery skylight; the anodized matte skin absorbs light just as its inner wool matrix absorbs stray transients.',
    absorptionCurve: [0.18, 0.41, 0.72, 0.84, 0.79, 0.68],
  },
];

export interface RoomPreset {
  id: string;
  label: string;
  volumeM3: number;
  floorArea: string;
  ceilingHeight: string;
  recommendedMonoliths: string;
  baseRt60: number;
}

export const ROOM_PRESETS: RoomPreset[] = [
  {
    id: 'intimate',
    label: 'Intimate Study',
    volumeM3: 48,
    floorArea: '18 m²',
    ceilingHeight: '2.7 m',
    recommendedMonoliths: 'Pair — SA-01 Compact',
    baseRt60: 0.24,
  },
  {
    id: 'sanctuary',
    label: 'Listening Sanctuary',
    volumeM3: 112,
    floorArea: '34 m²',
    ceilingHeight: '3.3 m',
    recommendedMonoliths: 'Pair — SA-02 Monolith',
    baseRt60: 0.32,
  },
  {
    id: 'salon',
    label: 'Grand Salon',
    volumeM3: 280,
    floorArea: '68 m²',
    ceilingHeight: '4.1 m',
    recommendedMonoliths: 'Quad — SA-03 Reference',
    baseRt60: 0.44,
  },
];

export const ATELIER_SALONS = [
  {
    city: 'Geneva',
    role: 'Acoustic Foundry & Anechoic Lab',
    address: 'Rue du Rhône 114, 1204 Genève',
    coords: '46.2044° N · 6.1432° E',
    tz: 'Europe/Zurich',
  },
  {
    city: 'Kyoto',
    role: 'Timber Milling & Listening Pavilion',
    address: 'Sakyo-ku Nanzenji 42, Kyoto 606',
    coords: '35.0116° N · 135.7681° E',
    tz: 'Asia/Tokyo',
  },
  {
    city: 'Milan',
    role: 'Private Stone Archive & Salon',
    address: 'Via Solferino 28, 20121 Milano',
    coords: '45.4754° N · 9.1886° E',
    tz: 'Europe/Rome',
  },
];
