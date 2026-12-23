import { getMedication } from './medications.js';

export const conditionLabels = {
  'renale-insufficiency': 'insuffisance rénale',
  'liver-disease': 'maladie hépatique',
  pregnancy: 'grossesse',
  'g6pd-deficiency': 'déficit en G6PD',
  'penicillin-allergy': 'allergie aux pénicillines',
  gout: 'goutte'
};

export const externalMedicationLabels = {
  warfarin: 'warfarine',
  methotrexate: 'méthotrexate',
  theophylline: 'théophylline'
};

export const monitoringOptions = [
  { id: 'nfs', label: 'NFS' },
  { id: 'dfg', label: 'DFG', title: 'Bilan rénal' },
  { id: 'transaminases', label: 'Transaminases', title: 'Bilan hépatique' },
  { id: 'serologie', label: 'VDRL / RPR' },
  { id: 'stp', label: 'STP', title: 'Suivi pour médicament à marge thérapeutique étroite (MTE)' }
];

export const biologyLabels = {
  crp: 'CRP',
  dfg: 'DFG',
  transaminases: 'Transaminases',
  leukocytes: 'Leucocytes',
  hemoglobin: 'Hémoglobine'
};

export const medicationSafety = {
  nitrofurantoine: {
    contraindications: ['renale-insufficiency', 'g6pd-deficiency'],
    monitoring: []
  },
  pivmecillinam: {
    monitoring: []
  },
  amoxicilline: {
    contraindications: ['penicillin-allergy'],
    monitoring: ['nfs']
  },
  'amoxicilline-clavulanate': {
    contraindications: ['penicillin-allergy'],
    monitoring: ['nfs']
  },
  'penicilline-g': {
    contraindications: ['penicillin-allergy'],
    monitoring: []
  },
  ampicilline: {
    contraindications: ['penicillin-allergy'],
    monitoring: ['nfs']
  },
  oxacilline: {
    contraindications: ['penicillin-allergy'],
    monitoring: ['nfs', 'transaminases']
  },
  ciprofloxacine: {
    contraindications: ['pregnancy'],
    interactions: ['warfarin', 'theophylline'],
    monitoring: ['nfs', 'transaminases']
  },
  levofloxacine: {
    contraindications: ['pregnancy'],
    interactions: ['warfarin', 'theophylline'],
    monitoring: ['nfs', 'transaminases']
  },
  vancomycine: {
    monitoring: ['nfs', 'dfg', 'stp']
  },
  gentamycine: {
    contraindications: ['renale-insufficiency', 'pregnancy'],
    monitoring: ['nfs', 'dfg', 'stp']
  },
  ceftriaxone: {
    monitoring: [],
    optionalMonitoring: ['nfs', 'transaminases', 'dfg']
  },
  rifampicine: {
    contraindications: ['liver-disease'],
    interactions: ['warfarin'],
    monitoring: ['transaminases', 'nfs']
  },
  isoniazide: {
    contraindications: ['liver-disease'],
    monitoring: ['transaminases', 'nfs']
  },
  pyrazinamide: {
    contraindications: ['liver-disease', 'gout'],
    monitoring: ['transaminases']
  },
  fluconazole: {
    interactions: ['warfarin'],
    monitoring: ['transaminases']
  }
};

export function formatBiologyValue(id, value) {
  const units = { crp: 'mg/L', dfg: 'ml/min', leukocytes: '/mm³', hemoglobin: 'g/dL' };
  return `${value} ${units[id] || ''}`.trim();
}

export function getConditionLabel(id) {
  return conditionLabels[id] || id;
}

export function getPatientMedicationLabel(medication) {
  const id = typeof medication === 'string' ? medication : medication?.id;
  return medication?.label || getMedication(id)?.dci || externalMedicationLabels[id] || id;
}
