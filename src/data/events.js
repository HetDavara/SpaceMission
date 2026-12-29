export const EVENTS = [
  {
    id: 'bvm',
    code: '01',
    title: 'BVM COLLEGE',
    subtitle: 'Heritage & Innovation',
    tagline: 'Birla Vishvakarma Mahavidyalaya — Est. 1948',
    description:
      'Explore the iconic cream-stone main building, central clock tower, palm-lined walkways, and circular fountain plaza where UDAAN 2027 begins.',
    accent: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.45)',
    gradient: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)',
  },
  {
    id: 'garba',
    code: '02',
    title: 'GARBA NIGHT',
    subtitle: 'Rhythm Under the Stars',
    tagline: 'Traditional Gujarati Folk & Dandiya Raas',
    description:
      'Walk through the ornate festival entrance onto the illuminated BVM lawn with golden fairy-light canopies, grand stage, and Garba circles.',
    accent: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.45)',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #ec4899 100%)',
  },
  {
    id: 'gslr',
    code: '03',
    title: 'GS VS LR',
    subtitle: 'The Ultimate Face-Off',
    tagline: 'General Secretary vs Ladies Representative',
    description:
      'Enter the high-voltage UDAAN showdown arena featuring dual-team stage lighting, giant LED backdrop, spirited student crowd, and runway.',
    accent: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.45)',
    gradient: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
  },
];

export const TRAVEL_STATES = {
  EXPLORING: 'EXPLORING',
  SPACESHIP_ARRIVING: 'SPACESHIP_ARRIVING',
  SPACESHIP_LANDED: 'SPACESHIP_LANDED',
  NEAR_SPACESHIP: 'NEAR_SPACESHIP',
  SPACESHIP_DEPARTING: 'SPACESHIP_DEPARTING',
  BOARDING: 'BOARDING',
  INSIDE_SPACESHIP: 'INSIDE_SPACESHIP',
  DESTINATION_SELECTION: 'DESTINATION_SELECTION',
  TAKING_OFF: 'TAKING_OFF',
  TRAVELLING: 'TRAVELLING',
  LANDING: 'LANDING',
  EXITING: 'EXITING',
};

export const SCENE_CONFIGS = {
  bvm: {
    robotSpawn: [0, 0, 17],
    robotRotY: Math.PI,
    landingPad: [-16.5, 0.55, 22.5],
    shipRotY: 0.42,
    boardingOffset: [2.6, 0, 0.6],
    bounds: { minX: -28, maxX: 28, minZ: -2, maxZ: 34 },
    colliders: [
      { type: 'box', minX: -22, maxX: 22, minZ: -18, maxZ: -3.2 }, // BVM Main Building
      { type: 'box', minX: -5.4, maxX: 5.4, minZ: -4, maxZ: 2.3 }, // Portico steps
      { type: 'circle', x: 0, z: 8.5, r: 4.85 }, // Circular Fountain Plaza
    ],
  },
  garba: {
    robotSpawn: [0, 0, 24.5],
    robotRotY: Math.PI,
    landingPad: [-15.5, 0.55, 25.5],
    shipRotY: 0.48,
    boardingOffset: [2.6, 0, 0.6],
    bounds: { minX: -26, maxX: 26, minZ: -22, maxZ: 34 },
    colliders: [
      { type: 'box', minX: -9.5, maxX: 9.5, minZ: -22, maxZ: -14 }, // Garba Stage
      { type: 'circle', x: 0, z: 0, r: 1.0 }, // Central Mandap Pole
      { type: 'circle', x: -4.4, z: 19, r: 0.9 }, // Entrance Left Pillar
      { type: 'circle', x: 4.4, z: 19, r: 0.9 }, // Entrance Right Pillar
    ],
  },
  gslr: {
    robotSpawn: [0, 0, 20.5],
    robotRotY: Math.PI,
    landingPad: [14.5, 0.55, 20.5],
    shipRotY: -0.52,
    boardingOffset: [-2.6, 0, 0.6],
    bounds: { minX: -22, maxX: 24, minZ: -14, maxZ: 28 },
    colliders: [
      { type: 'box', minX: -12.5, maxX: 12.5, minZ: -14, maxZ: -4 }, // Main Stage
      { type: 'box', minX: -2.0, maxX: 2.0, minZ: -5, maxZ: 4.8 }, // Catwalk Runway
    ],
  },
};
