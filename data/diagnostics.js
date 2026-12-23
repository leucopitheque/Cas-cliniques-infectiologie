export const diagnostics = [
  {
    id: 'trod-urinaire',
    name: 'TROD urinaire',
    family: 'Détection antigénique',
    description: 'Test rapide d’orientation diagnostique sur urine.',
    icon: 'trod',
    cost: 5,
    durationHours: 1,
    sampleIds: ['urines']
  },
  {
    id: 'ecbu',
    name: 'ECBU',
    family: 'Cytobactériologie',
    description: 'Examen cytobactériologique des urines.',
    icon: 'microscope',
    cost: 15,
    durationHours: 24,
    sampleIds: ['urines']
  },
  {
    id: 'hemocultures',
    name: 'Hémocultures',
    family: 'Culture sanguine',
    description: 'Recherche d’une bactériémie.',
    icon: 'culture',
    cost: 45,
    durationHours: 24,
    sampleIds: ['sang']
  },
  {
    id: 'nfs',
    name: 'NFS',
    family: 'Biologie générale',
    description: 'Numération sanguine : leucocytes, hémoglobine et autres lignes cellulaires.',
    icon: 'serum',
    cost: 8,
    durationHours: 1,
    sampleIds: ['sang']
  },
  {
    id: 'bilan-bio',
    name: 'Bilan bio (CRP, DFG, transaminases)',
    family: 'Biologie générale',
    description: 'Bilan biologique sanguin avec CRP, fonction rénale et transaminases.',
    icon: 'serum',
    cost: 12,
    durationHours: 2,
    sampleIds: ['sang']
  },
  {
    id: 'cytologie-lcr',
    name: 'Cytologie et biochimie du LCR',
    family: 'Analyse du LCR',
    description: 'Cellules, protéines et glucose du liquide céphalo-rachidien.',
    icon: 'lcr',
    cost: 20,
    durationHours: 4,
    sampleIds: ['lcr']
  },
  {
    id: 'ecbc',
    name: 'ECBC',
    family: 'Cytobactériologie des expectorations',
    description: 'Examen cytobactériologique des crachats.',
    icon: 'culture',
    cost: 18,
    durationHours: 24,
    sampleIds: ['crachat']
  },
  {
    id: 'culture',
    name: 'Culture',
    family: 'Culture microbiologique',
    description: 'Isolation, identification et antibiogramme d’un micro-organisme.',
    icon: 'culture',
    cost: 30,
    durationHours: 48,
    sampleIds: ['urines', 'sang', 'crachat', 'endo-cervical', 'lcr']
  },
  {
    id: 'gram',
    name: 'Coloration de Gram',
    family: 'Coloration',
    description: 'Coloration directe sur l’échantillon ou sur une culture.',
    icon: 'microscope',
    cost: 5,
    durationHours: 2,
    sampleIds: ['urines', 'sang', 'crachat', 'endo-cervical', 'lcr'],
    staining: true
  },
  {
    id: 'antibiogramme',
    name: 'Antibiogramme',
    family: 'Sensibilité aux antibiotiques',
    description: 'Sensibilité brute S/R/I d’une bactérie identifiée en culture.',
    icon: 'disk',
    cost: 25,
    durationHours: 24,
    sampleIds: ['urines', 'sang', 'crachat', 'endo-cervical', 'lcr'],
    requiresAny: ['ecbu', 'ecbc', 'culture', 'hemocultures']
  },
  {
    id: 'observation-directe',
    name: 'Observation directe',
    family: 'Microscopie',
    description: 'Examen direct à frais ou après coloration.',
    icon: 'microscope',
    cost: 5,
    durationHours: 1,
    sampleIds: ['urines', 'sang', 'crachat', 'endo-cervical', 'lcr']
  },
  {
    id: 'pcr',
    name: 'PCR / biologie moléculaire',
    family: 'Biologie moléculaire',
    description: 'Détection d’un acide nucléique : ARN16S, qPCR ou séquençage selon le cas.',
    icon: 'pcr',
    cost: 60,
    durationHours: 12,
    sampleIds: ['urines', 'sang', 'crachat', 'ecouvillon-nasopharyngé', 'endo-cervical', 'lcr']
  },
  {
    id: 'serologie',
    name: 'Sérologie',
    family: 'Immunologie',
    description: 'Recherche d’anticorps dans le sérum.',
    icon: 'serum',
    cost: 20,
    durationHours: 24,
    sampleIds: ['sang']
  },
  {
    id: 'vdrl',
    name: 'VDRL / RPR',
    family: 'Sérologie non tréponémique',
    description: 'Test non tréponémique quantitatif pour orienter et suivre la syphilis.',
    icon: 'serum',
    cost: 15,
    durationHours: 24,
    sampleIds: ['sang']
  },
  {
    id: 'tpha',
    name: 'TPHA / test tréponémique',
    family: 'Sérologie tréponémique',
    description: 'Test tréponémique confirmatif de la syphilis, à interpréter avec le VDRL/RPR.',
    icon: 'serum',
    cost: 20,
    durationHours: 24,
    sampleIds: ['sang']
  },
  {
    id: 'ziehl-neelsen',
    name: 'Ziehl-Neelsen / auramine',
    family: 'Coloration',
    description: 'Recherche de BAAR directe sur l’échantillon ou sur une culture.',
    icon: 'microscope',
    cost: 10,
    durationHours: 4,
    sampleIds: ['crachat', 'sang', 'lcr'],
    staining: true
  },
  {
    id: 'idr-tuberculine',
    name: 'IDR à la tuberculine',
    family: 'Test indirect',
    description: 'Tubercul-test à lire à 72 h, sans prélèvement microbiologique.',
    icon: 'test',
    cost: 8,
    durationHours: 72,
    sampleIds: []
  },
  {
    id: 'echocardiographie',
    name: 'Échocardiographie',
    family: 'Imagerie cardiaque',
    description: 'Recherche de végétations et d’atteinte valvulaire, sans prélèvement.',
    icon: 'heart',
    cost: 150,
    durationHours: 2,
    sampleIds: []
  }
];

export const diagnosticGroups = [
  { id: 'biologie-generale', label: 'Biologie générale', icon: 'serum', diagnosticIds: ['nfs', 'bilan-bio'] },
  { id: 'lcr', label: 'Analyse du LCR', icon: 'lcr', diagnosticIds: ['cytologie-lcr'] },
  { id: 'biologie-moleculaire', label: 'Biologie moléculaire', icon: 'biomol', diagnosticIds: ['pcr'] },
  { id: 'serologie', label: 'Sérologie', icon: 'serum', diagnosticIds: ['serologie', 'vdrl', 'tpha'] },
  { id: 'culture', label: 'Culture', icon: 'culture', diagnosticIds: ['hemocultures', 'ecbu', 'ecbc', 'culture', 'antibiogramme'] },
  { id: 'coloration', label: 'Coloration', icon: 'staining', diagnosticIds: ['gram', 'ziehl-neelsen', 'observation-directe'] },
  { id: 'autres', label: 'Autres examens', icon: 'test', diagnosticIds: ['trod-urinaire', 'idr-tuberculine', 'echocardiographie'] }
];

export function getDiagnostic(id) {
  return diagnostics.find((diagnostic) => diagnostic.id === id);
}
