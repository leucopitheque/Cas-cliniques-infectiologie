const medicationCatalog = [
  { id: 'fosfomycine', dci: 'Fosfomycine', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Fosfomycines' },
  { id: 'nitrofurantoine', dci: 'Nitrofurantoïne', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Nitrofuranes' },
  { id: 'pivmecillinam', dci: 'Pivmécillinam', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Amidinopenicillaniques' },
  { id: 'amoxicilline', dci: 'Amoxicilline', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Pénicillines' },
  { id: 'amoxicilline-clavulanate', dci: 'Amoxicilline + acide clavulanique', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Pénicillines + inhibiteur de β-lactamase' },
  { id: 'ampicilline', dci: 'Ampicilline', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Pénicillines' },
  { id: 'penicilline-g', dci: 'Pénicilline G', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Pénicillines' },
  { id: 'oxacilline', dci: 'Oxacilline', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Pénicillines anti-staphylococciques' },
  { id: 'cefaleaxine', dci: 'Céfaleaxine', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Céphalosporines' },
  { id: 'cefixime', dci: 'Cefixime', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Céphalosporines' },
  { id: 'ceftriaxone', dci: 'Ceftriaxone', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Céphalosporines' },
  { id: 'ciprofloxacine', dci: 'Ciprofloxacine', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Fluoroquinolones' },
  { id: 'levofloxacine', dci: 'Lévofloxacine', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Fluoroquinolones' },
  { id: 'trimethoprime', dci: 'Triméthoprime', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Diaminopyrimidines' },
  { id: 'doxycycline', dci: 'Doxycycline', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Tétracyclines' },
  { id: 'azithromycine', dci: 'Azithromycine', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Macrolides' },
  { id: 'metronidazole', dci: 'Métronidazole', pharmacologicalClass: 'Antibactérien et antiparasitaire', chemicalClass: 'Nitroimidazoles' },
  { id: 'vancomycine', dci: 'Vancomycine', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Glycopeptides' },
  { id: 'daptomycine', dci: 'Daptomycine', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Lipopeptides' },
  { id: 'gentamicine', dci: 'Gentamicine', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Aminosides' },
  { id: 'rifampicine', dci: 'Rifampicine', pharmacologicalClass: 'Antituberculeux', chemicalClass: 'Rifamycines' },
  { id: 'isoniazide', dci: 'Isoniazide', pharmacologicalClass: 'Antituberculeux', chemicalClass: 'Hydrazides' },
  { id: 'pyrazinamide', dci: 'Pyrazinamide', pharmacologicalClass: 'Antituberculeux', chemicalClass: 'Pyrazinamide' },
  { id: 'ethambutol', dci: 'Ethambutol', pharmacologicalClass: 'Antituberculeux', chemicalClass: 'Éthanolamines' },
  { id: 'fluconazole', dci: 'Fluconazole', pharmacologicalClass: 'Antifongique', chemicalClass: 'Azolés' },
  { id: 'itraconazole', dci: 'Itraconazole', pharmacologicalClass: 'Antifongique', chemicalClass: 'Azolés' },
  { id: 'amphotericine-b', dci: 'Amphotéricine B', pharmacologicalClass: 'Antifongique', chemicalClass: 'Polyènes' },
  { id: 'aciclovir', dci: 'Aciclovir', pharmacologicalClass: 'Antiviral', chemicalClass: 'Nucléosides' },
  { id: 'oseltamivir', dci: 'Oseltamivir', pharmacologicalClass: 'Antiviral', chemicalClass: 'Inhibiteurs de neuraminidase' },
  { id: 'tenofovir', dci: 'Ténofovir', pharmacologicalClass: 'Antiviral', chemicalClass: 'Nucléotides' },
  { id: 'sofosbuvir', dci: 'Sofosbuvir', pharmacologicalClass: 'Antiviral', chemicalClass: 'Inhibiteurs de polymérase' },
  { id: 'albendazole', dci: 'Albendazole', pharmacologicalClass: 'Antiparasitaire', chemicalClass: 'Benzimidazoles' },
  { id: 'ivermectine', dci: 'Ivermectine', pharmacologicalClass: 'Antiparasitaire', chemicalClass: 'Avermectines' },
  { id: 'praziquantel', dci: 'Praziquantel', pharmacologicalClass: 'Antiparasitaire', chemicalClass: 'Pyrazinoisoquinolines' },
  { id: 'chloroquine', dci: 'Chloroquine', pharmacologicalClass: 'Antiparasitaire', chemicalClass: '4-aminoquinolines' }
];

const ansmSource = { label: 'ANSM — notices des médicaments', url: 'https://www.ansm.sante.fr/' };
const cdcTbSource = { label: 'CDC — Effets indésirables de la tuberculose', url: 'https://www.cdc.gov/tb/hcp/treatment/adverse-events.html' };

const adverseEffectsByMedication = {
  fosfomycine: ['Diarrhée', 'Nausées', 'Réactions allergiques'],
  nitrofurantoine: ['Nausées', 'Diarrhée', 'Pneumopathie', 'Neuropathie périphérique'],
  pivmecillinam: ['Diarrhée', 'Nausées', 'Éruption cutanée'],
  amoxicilline: ['Diarrhée', 'Nausées', 'Éruption cutanée', 'Réaction anaphylactique'],
  'amoxicilline-clavulanate': ['Diarrhée', 'Nausées', 'Éruption cutanée', 'Réaction anaphylactique'],
  ampicilline: ['Diarrhée', 'Nausées', 'Éruption cutanée', 'Réaction anaphylactique'],
  'penicilline-g': ['Réaction anaphylactique', 'Éruption cutanée', 'Neurotoxicité aux doses élevées'],
  oxacilline: ['Nausées', 'Diarrhée', 'Néphrite interstitielle', 'Éruption cutanée'],
  cefaleaxine: ['Diarrhée', 'Nausées', 'Éruption cutanée'],
  cefixime: ['Diarrhée', 'Nausées', 'Éruption cutanée'],
  ceftriaxone: ['Diarrhée', 'Éruption cutanée', 'Lithiase biliaire', 'Anémie hémolytique'],
  ciprofloxacine: ['Tendinopathie', 'Neuropathie', 'Troubles psychiques', 'Photosensibilité'],
  levofloxacine: ['Tendinopathie', 'Neuropathie', 'Troubles psychiques', 'Photosensibilité'],
  trimethoprime: ['Hyperkaliémie', 'Éruption cutanée', 'Troubles gastro-intestinaux'],
  doxycycline: ['Photosensibilité', 'Œsophagite', 'Troubles gastro-intestinaux'],
  azithromycine: ['Diarrhée', 'Nausées', 'Prolongation de l’intervalle QT'],
  metronidazole: ['Goût métallique', 'Nausées', 'Neuropathie', 'Réaction avec l’alcool'],
  vancomycine: ['Néphrotoxicité', 'Ototoxicité', 'Syndrome de l’homme rouge'],
  daptomycine: ['Myopathie', 'Neuropathie', 'Éruption cutanée'],
  gentamicine: ['Néphrotoxicité', 'Ototoxicité'],
  rifampicine: ['Hépatotoxicité', 'Urines et liquides orange', 'Interactions médicamenteuses'],
  isoniazide: ['Hépatotoxicité', 'Neuropathie périphérique'],
  pyrazinamide: ['Hépatotoxicité', 'Hyperuricémie', 'Arthralgies'],
  ethambutol: ['Névrite optique'],
  fluconazole: ['Nausées', 'Maux de tête', 'Hépatotoxicité'],
  itraconazole: ['Nausées', 'Hépatotoxicité', 'Insuffisance cardiaque'],
  'amphotericine-b': ['Néphrotoxicité', 'Hypokaliémie', 'Frissons et fièvre'],
  aciclovir: ['Néphrotoxicité', 'Neurotoxicité', 'Éruption cutanée'],
  oseltamivir: ['Nausées', 'Vomissements', 'Maux de tête'],
  tenofovir: ['Néphrotoxicité', 'Atteinte osseuse'],
  sofosbuvir: ['Fatigue', 'Maux de tête', 'Nausées'],
  albendazole: ['Troubles gastro-intestinaux', 'Hépatotoxicité', 'Alopécie'],
  ivermectine: ['Vertiges', 'Nausées', 'Éruption cutanée'],
  praziquantel: ['Maux de tête', 'Vertiges', 'Douleurs abdominales'],
  chloroquine: ['Troubles visuels', 'Troubles gastro-intestinaux', 'Cardiotoxicité']
};

export const medications = medicationCatalog.map((medication) => ({
  ...medication,
  adverseEffects: adverseEffectsByMedication[medication.id] || ['Consulter la notice du médicament'],
  adverseEffectsSource: ['rifampicine', 'isoniazide', 'pyrazinamide', 'ethambutol'].includes(medication.id)
    ? cdcTbSource
    : ansmSource
}));

export function getMedication(id) {
  return medications.find((medication) => medication.id === id);
}

export function getMedicationClasses() {
  return [...new Set(medications.map((medication) => medication.pharmacologicalClass))].sort();
}
