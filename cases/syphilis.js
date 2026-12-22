import { bloodDiagnostics, defaultDiagnostics } from './utils.js';

const syphilisPatient = {
  name: 'Noé',
  age: 32,
  sex: 'male',
  skin: 'light',
  presentation: 'Chancre génital indolore, suivi d’une éruption cutanée et d’adénopathies.',
  context: 'Rapport sexuel récent, sans traitement en cours ni allergie aux pénicillines connue.',
  symptoms: ['Chancre indolore', 'Éruption cutanée', 'Adénopathies', 'Fatigue'],
  biology: { crp: 25, dfg: 110, transaminases: 'normales', leukocytes: 8500, hemoglobin: 14.0 },
  conditions: [],
  currentMedications: []
};

export const syphilisCase = {
  id: 'syphilis-pallidum',
  number: 5,
  title: 'Syphilis — Treponema pallidum',
  level: 'Avancé',
  duration: '20 minutes',
  introduction: 'Noé, 32 ans, présente un chancre génital indolore puis une éruption cutanée et des adénopathies.',
  pathology: { id: 'syphilis', label: 'Syphilis primaire ou secondaire' },
  diagnosticHypothesis: 'Syphilis primaire ou secondaire probable',
  microorganismId: 'treponema-pallidum',
  patient: syphilisPatient,
  diagnostics: {
    ...defaultDiagnostics(),
    ...bloodDiagnostics(syphilisPatient, false),
    vdrl: {
      result: 'VDRL positif, titre 1/16. Test non tréponémique : il oriente vers une syphilis active et sert au suivi des titres. Un faux positif est possible (auto-immunité, infection virale, grossesse, etc.) et un faux négatif au stade très précoce ou après traitement.',
      helpful: true,
      reveals: ['syphilis']
    },
    tpha: {
      result: 'TPHA positif. Test tréponémique confirmatif : à interpréter avec le VDRL/RPR et la clinique. Il reste généralement positif après guérison et ne mesure pas l’activité ; un faux négatif est possible au stade très précoce.',
      helpful: true,
      reveals: ['syphilis']
    },
    culture: {
      result: 'Treponema pallidum ne se cultive pas en routine dans les laboratoires courants. Le diagnostic repose sur la sérologie tréponémique et non tréponémique.',
      helpful: false
    },
    gram: {
      result: 'Treponema pallidum n’est pas visible classiquement à la coloration de Gram. Les tests sérologiques sont indispensables.',
      helpful: false
    }
  },
  susceptibility: {
    'penicilline-g': 'sensitive'
  },
  antibiogram: [
    { medicationId: 'penicilline-g', result: 'S' }
  ],
  effectiveRegimens: [
    ['penicilline-g']
  ],
  monitoring: ['serologie'],
  treatmentDuration: 'Pénicilline G benzathine : 2,4 millions d’unités IM en dose unique pour une syphilis primaire, secondaire ou latente précoce ; adapter au stade et à une éventuelle atteinte neurologique.',
  evolution: {
    delayDays: 14,
    improved: 'Après 14 jours, le chancre et l’éruption régressent avec la pénicilline G. Le diagnostic sérologique et le traitement adapté ont été choisis.',
    aggravated: 'Après 14 jours, les lésions persistent ou s’aggravent. Le microorganisme ou le traitement choisi n’était pas adapté.',
    stable: 'Après 14 jours, l’état de Noé ne s’améliore pas avec le traitement choisi.'
  },
  debrief: 'Le diagnostic de syphilis combine un test non tréponémique (VDRL ou RPR), utile pour l’activité et le suivi des titres, et un test tréponémique (TPHA, FTA-ABS ou EIA), utile pour confirmer. Un test tréponémique reste souvent positif après traitement. Les VDRL/RPR peuvent être faux positifs dans certaines situations et faux négatifs au stade très précoce ; un résultat négatif ne doit donc pas exclure seul la syphilis. Interpréter les deux types de tests avec la clinique : VDRL/RPR positif avec TPHA positif oriente vers une infection active ; VDRL/RPR négatif avec TPHA positif peut refléter une infection ancienne traitée ou un faux négatif précoce ; VDRL/RPR positif avec TPHA négatif doit faire rechercher un faux positif ou une syphilis très précoce. Dépister le VIH et les autres IST. La pénicilline G benzathine est le traitement de référence des formes précoces ; le schéma change en cas de neurosyphilis. Un suivi clinique et sérologique VDRL/RPR est nécessaire après traitement, notamment à 6 et 12 mois.'
};
