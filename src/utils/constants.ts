// Medical Constants and Protocols

// ACLS Medications
export const MEDICATIONS = {
  EPINEPHRINE: {
    name: 'Epinefrina',
    dose: '1mg',
    route: 'IV/IO',
    interval: 180, // 3 minutes
    maxDoses: null,
    description: 'Vasoconstritor, aumenta pressão de perfusão coronariana'
  },
  AMIODARONE: {
    name: 'Amiodarona',
    dose: '300mg',
    route: 'IV/IO',
    interval: null,
    maxDoses: 2,
    description: 'Antiarrítmico para FV/TV sem pulso refratárias'
  },
  LIDOCAINE: {
    name: 'Lidocaína',
    dose: '1-1.5mg/kg',
    route: 'IV/IO',
    interval: null,
    maxDoses: 2,
    description: 'Alternativa à amiodarona para FV/TV sem pulso'
  },
  ATROPINE: {
    name: 'Atropina',
    dose: '1mg',
    route: 'IV/IO',
    interval: 300, // 5 minutes
    maxDoses: 3,
    description: 'Para bradiarritmias sintomáticas'
  },
  ADENOSINE: {
    name: 'Adenosina',
    dose: '6mg',
    route: 'IV',
    interval: 120, // 2 minutes
    maxDoses: 3,
    description: 'Para taquicardia supraventricular'
  },
  MAGNESIUM: {
    name: 'Sulfato de Magnésio',
    dose: '1-2g',
    route: 'IV',
    interval: null,
    maxDoses: 1,
    description: 'Para Torsades de Pointes'
  },
  CALCIUM: {
    name: 'Gluconato de Cálcio',
    dose: '1-2g',
    route: 'IV',
    interval: null,
    maxDoses: null,
    description: 'Para hipercalemia, overdose de bloqueadores de canal de cálcio'
  },
  BICARBONATE: {
    name: 'Bicarbonato de Sódio',
    dose: '1mEq/kg',
    route: 'IV',
    interval: null,
    maxDoses: null,
    description: 'Para acidose metabólica severa, hipercalemia'
  }
} as const;

// Arrest Types and Protocols
export const ARREST_TYPES = {
  VF_VT: {
    name: 'FV/TV',
    fullName: 'Fibrilação Ventricular / Taquicardia Ventricular',
    shockable: true,
    protocol: 'defibrillation',
    energy: [200, 300, 360], // Joules for biphasic
    description: 'Ritmo chocável - iniciar RCP e desfibrilação imediata'
  },
  ASYSTOLE: {
    name: 'Assistolia',
    fullName: 'Assistolia',
    shockable: false,
    protocol: 'non_shockable',
    energy: null,
    description: 'Ritmo não chocável - RCP de alta qualidade e medicações'
  },
  PEA: {
    name: 'AESP',
    fullName: 'Atividade Elétrica Sem Pulso',
    shockable: false,
    protocol: 'non_shockable',
    energy: null,
    description: 'Ritmo não chocável - buscar causas reversíveis'
  }
} as const;

// Reversible Causes (H's and T's)
export const REVERSIBLE_CAUSES = {
  HYPOVOLEMIA: 'Hipovolemia',
  HYPOXIA: 'Hipóxia',
  HYDROGEN: 'Acidose (íons hidrogênio)',
  HYPO_HYPERKALEMIA: 'Hipo/Hipercalemia',
  HYPOTHERMIA: 'Hipotermia',
  TOXINS: 'Toxinas',
  TAMPONADE: 'Tamponamento cardíaco',
  TENSION_PNEUMOTHORAX: 'Pneumotórax hipertensivo',
  THROMBOSIS_CORONARY: 'Trombose coronariana',
  THROMBOSIS_PULMONARY: 'Tromboembolismo pulmonar'
} as const;

// CPR Quality Metrics
export const CPR_QUALITY = {
  COMPRESSION_RATE: {
    min: 100,
    max: 120,
    unit: 'compressions/min'
  },
  COMPRESSION_DEPTH: {
    min: 5,
    max: 6,
    unit: 'cm'
  },
  COMPRESSION_FRACTION: {
    target: 0.8, // 80%
    unit: 'fraction'
  },
  VENTILATION_RATE: {
    target: 10,
    unit: 'breaths/min'
  },
  PULSE_CHECK_DURATION: {
    max: 10,
    unit: 'seconds'
  }
} as const;

// Timing Constants
export const TIMING = {
  CYCLE_LENGTH: 120, // 2 minutes
  EPINEPHRINE_INTERVAL: 180, // 3 minutes
  PULSE_CHECK_MAX: 10, // 10 seconds
  PRE_SHOCK_PAUSE_MAX: 5, // 5 seconds
  POST_SHOCK_PAUSE_MAX: 5, // 5 seconds
  CYCLE_WARNING: 10, // Warning 10 seconds before cycle end
  EPINEPHRINE_WARNING: 30 // Warning 30 seconds before epinephrine due
} as const;

// Energy Levels for Defibrillation
export const ENERGY_LEVELS = {
  BIPHASIC: [200, 300, 360],
  MONOPHASIC: [360, 360, 360],
  CARDIOVERSION: [50, 100, 200, 300, 360],
  PEDIATRIC_FACTOR: 2 // J/kg for pediatric patients
} as const;

// User Roles and Permissions
export const USER_ROLES = {
  MEDICO: {
    name: 'Médico',
    permissions: ['all'],
    features: ['advanced_protocols', 'medication_administration', 'defibrillation']
  },
  ENFERMEIRO: {
    name: 'Enfermeiro',
    permissions: ['basic_care', 'medication_assist'],
    features: ['basic_protocols', 'medication_preparation', 'monitoring']
  },
  TECNICO: {
    name: 'Técnico',
    permissions: ['support'],
    features: ['equipment_setup', 'basic_monitoring']
  },
  ESTUDANTE: {
    name: 'Estudante',
    permissions: ['observation'],
    features: ['learning_mode', 'guided_protocols']
  }
} as const;

// Sound Profiles
export const SOUND_PROFILES = {
  NORMAL: {
    name: 'Normal',
    metronome: true,
    alerts: true,
    haptics: true,
    volume: 0.8
  },
  VIBRATION: {
    name: 'Vibração',
    metronome: false,
    alerts: false,
    haptics: true,
    volume: 0
  },
  SILENT: {
    name: 'Silencioso',
    metronome: false,
    alerts: false,
    haptics: false,
    volume: 0
  }
} as const;

// Protocols
export const PROTOCOLS = {
  AHA_2020: {
    name: 'AHA 2020',
    organization: 'American Heart Association',
    year: 2020,
    features: ['standard_timing', 'compression_feedback']
  },
  ERC_2021: {
    name: 'ERC 2021',
    organization: 'European Resuscitation Council',
    year: 2021,
    features: ['european_guidelines', 'modified_timing']
  }
} as const;

// Quality Indicators
export const QUALITY_INDICATORS = {
  EXCELLENT: { min: 90, color: 'green', label: 'Excelente' },
  GOOD: { min: 75, color: 'blue', label: 'Bom' },
  FAIR: { min: 60, color: 'yellow', label: 'Regular' },
  POOR: { min: 0, color: 'red', label: 'Insuficiente' }
} as const;

// Export common arrays for UI components
export const MEDICATION_LIST = Object.keys(MEDICATIONS);
export const ARREST_TYPE_LIST = Object.keys(ARREST_TYPES);
export const USER_ROLE_LIST = Object.keys(USER_ROLES);
export const PROTOCOL_LIST = Object.keys(PROTOCOLS);
export const SOUND_PROFILE_LIST = Object.keys(SOUND_PROFILES);