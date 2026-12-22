export const diagnostics = [
  {
    id: 'trod-urinaire',
    name: 'TROD urinaire',
    family: 'Détection antigénique',
    description: 'Test rapide d’orientation diagnostique sur urine.',
    icon: 'trod'
  },
  {
    id: 'ecbu',
    name: 'ECBU',
    family: 'Cytobactériologie',
    description: 'Examen cytobactériologique des urines.',
    icon: 'microscope'
  },
  {
    id: 'hemocultures',
    name: 'Hémocultures',
    family: 'Culture sanguine',
    description: 'Recherche d’une bactériémie.',
    icon: 'culture'
  },
  {
    id: 'culture',
    name: 'Culture',
    family: 'Culture microbiologique',
    description: 'Isolation et identification d’un micro-organisme.',
    icon: 'culture'
  },
  {
    id: 'gram',
    name: 'Coloration de Gram',
    family: 'Coloration',
    description: 'Observation de la morphologie et de la coloration des bactéries.',
    icon: 'microscope',
    requiresAny: ['ecbu', 'culture', 'hemocultures']
  },
  {
    id: 'catalase',
    name: 'Test de catalase',
    family: 'Biochimie bactérienne',
    description: 'Recherche de l’enzyme catalase.',
    icon: 'test',
    requiresAny: ['ecbu', 'culture', 'hemocultures']
  },
  {
    id: 'oxidase',
    name: 'Test d’oxydase',
    family: 'Biochimie bactérienne',
    description: 'Recherche de l’enzyme cytochrome c oxydase.',
    icon: 'test',
    requiresAny: ['ecbu', 'culture', 'hemocultures']
  },
  {
    id: 'antibiogramme',
    name: 'Antibiogramme',
    family: 'Sensibilité aux antibiotiques',
    description: 'Mesure la sensibilité d’une bactérie identifiée.',
    icon: 'disk',
    requiresAny: ['ecbu', 'culture', 'hemocultures']
  },
  {
    id: 'observation-directe',
    name: 'Observation directe',
    family: 'Microscopie',
    description: 'Examen direct à frais ou après coloration.',
    icon: 'microscope'
  },
  {
    id: 'pcr',
    name: 'PCR',
    family: 'Biologie moléculaire',
    description: 'Détection d’un acide nucléique ciblé.',
    icon: 'pcr'
  },
  {
    id: 'serologie',
    name: 'Sérologie',
    family: 'Immunologie',
    description: 'Recherche d’anticorps dans le sérum.',
    icon: 'serum'
  },
  {
    id: 'ziehl-neelsen',
    name: 'Ziehl-Neelsen',
    family: 'Coloration',
    description: 'Recherche de bacilles acido-alcoolo-résistants.',
    icon: 'microscope'
  },
  {
    id: 'echocardiographie',
    name: 'Échocardiographie',
    family: 'Imagerie cardiaque',
    description: 'Recherche de végétations et d’atteinte valvulaire.',
    icon: 'heart'
  }
];

export function getDiagnostic(id) {
  return diagnostics.find((diagnostic) => diagnostic.id === id);
}
