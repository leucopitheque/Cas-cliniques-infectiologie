export const diagnostics = [
  {
    id: 'trod-urinaire',
    name: 'TROD urinaire',
    family: 'Détection antigénique',
    description: 'Test rapide d’orientation diagnostique sur urine.',
    icon: 'trod',
    cost: 5,
    durationHours: 1
  },
  {
    id: 'ecbu',
    name: 'ECBU',
    family: 'Cytobactériologie',
    description: 'Examen cytobactériologique des urines.',
    icon: 'microscope',
    cost: 15,
    durationHours: 24
  },
  {
    id: 'hemocultures',
    name: 'Hémocultures',
    family: 'Culture sanguine',
    description: 'Recherche d’une bactériémie.',
    icon: 'culture',
    cost: 45,
    durationHours: 24
  },
  {
    id: 'culture',
    name: 'Culture',
    family: 'Culture microbiologique',
    description: 'Isolation, identification et antibiogramme d’un micro-organisme.',
    icon: 'culture',
    cost: 30,
    durationHours: 48
  },
  {
    id: 'gram',
    name: 'Coloration de Gram',
    family: 'Coloration',
    description: 'Observation de la morphologie et de la coloration des bactéries.',
    icon: 'microscope',
    cost: 5,
    durationHours: 2,
    requiresAny: ['ecbu', 'culture', 'hemocultures']
  },
  {
    id: 'antibiogramme',
    name: 'Antibiogramme',
    family: 'Sensibilité aux antibiotiques',
    description: 'Mesure la sensibilité d’une bactérie identifiée.',
    icon: 'disk',
    cost: 25,
    durationHours: 24,
    requiresAny: ['ecbu', 'culture', 'hemocultures']
  },
  {
    id: 'observation-directe',
    name: 'Observation directe',
    family: 'Microscopie',
    description: 'Examen direct à frais ou après coloration.',
    icon: 'microscope',
    cost: 5,
    durationHours: 1
  },
  {
    id: 'pcr',
    name: 'PCR / biologie moléculaire',
    family: 'Biologie moléculaire',
    description: 'Détection d’un acide nucléique : ARN16S, qPCR ou séquençage selon le cas.',
    icon: 'pcr',
    cost: 60,
    durationHours: 12
  },
  {
    id: 'serologie',
    name: 'Sérologie',
    family: 'Immunologie',
    description: 'Recherche d’anticorps dans le sérum.',
    icon: 'serum',
    cost: 20,
    durationHours: 24
  },
  {
    id: 'ziehl-neelsen',
    name: 'Ziehl-Neelsen / auramine',
    family: 'Coloration',
    description: 'Recherche de bacilles acido-alcoolo-résistants.',
    icon: 'microscope',
    cost: 10,
    durationHours: 4
  },
  {
    id: 'idr-tuberculine',
    name: 'IDR à la tuberculine',
    family: 'Test indirect',
    description: 'Tubercul-test à lire à 72 h, avec faux positifs et faux négatifs possibles.',
    icon: 'test',
    cost: 8,
    durationHours: 72
  },
  {
    id: 'echocardiographie',
    name: 'Échocardiographie',
    family: 'Imagerie cardiaque',
    description: 'Recherche de végétations et d’atteinte valvulaire.',
    icon: 'heart',
    cost: 150,
    durationHours: 2
  }
];

export function getDiagnostic(id) {
  return diagnostics.find((diagnostic) => diagnostic.id === id);
}
