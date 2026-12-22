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
    id: 'antibiogramme',
    name: 'Antibiogramme',
    family: 'Sensibilité aux antibiotiques',
    description: 'Mesure la sensibilité d’une bactérie identifiée.',
    icon: 'disk',
    requiresAny: ['ecbu', 'culture']
  },
  {
    id: 'culture',
    name: 'Culture',
    family: 'Culture microbiologique',
    description: 'Isolation et identification d’un micro-organisme.',
    icon: 'culture'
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
  }
];

export function getDiagnostic(id) {
  return diagnostics.find((diagnostic) => diagnostic.id === id);
}
