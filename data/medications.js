export const medications = [
  { id: 'fosfomycine', dci: 'Fosfomycine', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Fosfomycines' },
  { id: 'nitrofurantoine', dci: 'Nitrofurantoïne', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Nitrofuranes' },
  { id: 'pivmecillinam', dci: 'Pivmécillinam', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Amidinopenicillaniques' },
  { id: 'amoxicilline', dci: 'Amoxicilline', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Pénicillines' },
  { id: 'ampicilline', dci: 'Ampicilline', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Pénicillines' },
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
  { id: 'gentamycine', dci: 'Gentamycine', pharmacologicalClass: 'Antibactérien', chemicalClass: 'Aminosides' },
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

export function getMedication(id) {
  return medications.find((medication) => medication.id === id);
}

export function getMedicationClasses() {
  return [...new Set(medications.map((medication) => medication.pharmacologicalClass))].sort();
}
