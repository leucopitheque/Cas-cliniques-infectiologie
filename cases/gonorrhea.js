import { bloodDiagnostics, defaultDiagnostics, makeAntibiogram, sampleOutcomes } from './utils.js';

const gonorrheaPatient = {
  name: 'Maya',
  age: 23,
  sex: 'female',
  skin: 'medium',
  presentation: 'Écoulement genital purulent, brûlures urinaires et douleur pelvienne.',
  context: 'Rapport sexuel récent, sans grossesse ni traitement en cours.',
  symptoms: ['Écoulement purulent', 'Brûlures urinaires', 'Douleur pelvienne'],
  biology: { crp: 35, dfg: 105, transaminases: 'normales', leukocytes: 11000, hemoglobin: 12.9 },
  conditions: [],
  currentMedications: []
};

const susceptibility = {
  ceftriaxone: 'sensitive',
  cefixime: 'sensitive',
  azithromycine: 'intermediate',
  doxycycline: 'resistant',
  'penicilline-g': 'resistant'
};

const pcrTargets = {
  'neisseria-gonorrhoeae': {
    result: 'NAAT positive pour Neisseria gonorrhoeae.',
    helpful: true,
    reveals: ['bacterie']
  },
  'chlamydia-trachomatis': {
    result: 'NAAT positive pour Chlamydia trachomatis.',
    helpful: true,
    reveals: ['bacterie']
  }
};

export const gonorrheaCase = {
  id: 'gonorrhee-neisseria',
  number: 6,
  title: 'Gonorrhée',
  level: 'Avancé',
  duration: '20 minutes',
  introduction: 'Maya, 23 ans, consulte pour un écoulement genital purulent, des brûlures urinaires et une douleur pelvienne.',
  pathology: { id: 'gonorrhee', label: 'Gonorrhée urogénitale' },
  diagnosticHypothesis: 'Infection urogénitale : étiologie à déterminer',
  microorganismId: 'neisseria-gonorrhoeae',
  patient: gonorrheaPatient,
  diagnostics: {
    ...defaultDiagnostics(),
    ...bloodDiagnostics(gonorrheaPatient, false),
    pcr: {
      samples: sampleOutcomes(['urines', 'endo-cervical'], pcrTargets['neisseria-gonorrhoeae'])
    },
    culture: {
      samples: sampleOutcomes('endo-cervical', {
        result: 'Culture sur milieu sélectif : diplocoques à Gram négatif, catalase et oxydase positifs.',
        helpful: true,
        reveals: ['bacterie']
      })
    },
    gram: {
      samples: sampleOutcomes('endo-cervical', {
        result: 'Diplocoques à Gram négatif intracellulaires dans des polynucléaires.',
        cultureResult: 'Culture positive à Gram négatif : diplocoques typiques de Neisseria gonorrhoeae.',
        helpful: true
      })
    },
    antibiogramme: {
      samples: sampleOutcomes('endo-cervical', {
        result: 'Antibiogramme réalisé sur la culture.',
        helpful: true,
        reveals: ['resistance']
      })
    }
  },
  pcrResults: {
    urines: pcrTargets,
    'endo-cervical': pcrTargets
  },
  coinfection: 'chlamydia-trachomatis',
  susceptibility,
  targetMedicationIds: ['ceftriaxone', 'cefixime'],
  coinfectionCoverage: ['azithromycine', 'doxycycline'],
  antibiogram: makeAntibiogram(susceptibility, ['ceftriaxone', 'cefixime', 'azithromycine', 'doxycycline', 'penicilline-g']),
  effectiveRegimens: [
    ['ceftriaxone', 'azithromycine'],
    ['ceftriaxone', 'doxycycline'],
    ['cefixime', 'azithromycine'],
    ['cefixime', 'doxycycline']
  ],
  treatmentDuration: 'Ceftriaxone IM en dose unique ou cefixime per os selon les recommandations locales, associé à un traitement de la chlamydiose : azithromycine en dose unique ou doxycycline pendant 7 jours si la coinfection n’est pas exclue.',
  evolution: {
    delayDays: 7,
    improved: 'Après 7 jours, l’écoulement et les brûlures régressent avec le traitement de la gonorrhée et de la coinfection.',
    aggravated: 'Après 7 jours, les symptômes persistent ou s’aggravent. Le microorganisme, l’antibiotique ou la couverture de la coinfection était inadapté.',
    stable: 'Après 7 jours, l’état de Maya ne s’améliore pas avec le traitement choisi.'
  },
  debrief: 'La NAAT urinaire ou génitale est l’examen de première intention pour Neisseria gonorrhoeae et permet de rechercher Chlamydia trachomatis. Le Gram direct et la culture sur milieu sélectif sont utiles, notamment pour l’antibiogramme en cas d’échec ou de résistance. Le ceftriaxone est généralement privilégié ; le cefixime constitue une alternative uniquement si les recommandations locales le permettent. En l’absence d’exclusion d’une chlamydiose, associer azithromycine en dose unique ou doxycycline pendant 7 jours ; l’azithromycine ne remplace pas le traitement de la gonorrhée elle-même.'
};
