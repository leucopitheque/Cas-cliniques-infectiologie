import { getMicroorganism } from '../data/microorganisms.js';
import { bloodDiagnostics, defaultDiagnostics, makeAntibiogram, sampleOutcomes } from './utils.js';

function makeChlamydiaVariant({
  id,
  number,
  title,
  level,
  duration,
  introduction,
  pathologyLabel,
  diagnosticHypothesis,
  patient,
  effectiveRegimens,
  treatmentDuration,
  debrief,
  delayDays = 7
}) {
  const microorganism = getMicroorganism('chlamydia-trachomatis');
  const pcrOutcome = {
    result: `NAAT positive pour ${microorganism.name}.`,
    helpful: true,
    reveals: ['bacterie']
  };
  const pcrTargets = {
    'chlamydia-trachomatis': pcrOutcome,
    'neisseria-gonorrhoeae': {
      result: 'NAAT négative pour Neisseria gonorrhoeae.',
      helpful: true
    }
  };
  return {
    id,
    number,
    title,
    level,
    duration,
    family: 'chlamydia',
    introduction,
    pathology: { id: 'chlamydia-urogenitale', label: pathologyLabel },
    diagnosticHypothesis,
    microorganismId: microorganism.id,
    patient,
    diagnostics: {
      ...defaultDiagnostics(),
      ...bloodDiagnostics(patient, false),
      pcr: {
        samples: sampleOutcomes(['urines', 'endo-cervical'], pcrOutcome)
      },
      culture: {
        result: 'Culture non contributive sur ce prélèvement.',
        helpful: false
      },
      gram: {
        result: 'Coloration de Gram non contributive sur ce prélèvement.',
        helpful: false
      }
    },
    pcrResults: {
      urines: pcrTargets,
      'endo-cervical': pcrTargets
    },
    susceptibility: {
      azithromycine: 'sensitive',
      doxycycline: 'sensitive',
      'amoxicilline-clavulanate': 'sensitive'
    },
    antibiogram: makeAntibiogram(
      { azithromycine: 'sensitive', doxycycline: 'sensitive', 'amoxicilline-clavulanate': 'sensitive' },
      ['azithromycine', 'doxycycline', 'amoxicilline-clavulanate']
    ),
    effectiveRegimens,
    treatmentDuration,
    evolution: {
      delayDays,
      improved: `Après ${delayDays} jours, les symptômes de ${patient.name} régressent avec le schéma adapté.`,
      aggravated: `Après ${delayDays} jours, les symptômes persistent ou s’aggravent. Le microorganisme ou l’antibiotique choisi n’était pas adapté.`,
      stable: `Après ${delayDays} jours, l’état de ${patient.name} ne s’améliore pas avec le traitement choisi.`
    },
    debrief
  };
}

export const chlamydiaVariants = [
  makeChlamydiaVariant({
    id: 'chlamydia-urogenitale',
    number: '4A',
    title: 'Infection urogénitale',
    level: 'Intermédiaire',
    duration: '15 minutes',
    introduction: 'Sofia, 26 ans, consulte pour des brûlures urinaires et un écoulement vaginal sans fièvre.',
    pathologyLabel: 'Infection urogénitale',
    diagnosticHypothesis: 'Infection urogénitale : étiologie à déterminer',
    patient: {
      name: 'Sofia',
      age: 26,
      sex: 'female',
      skin: 'medium',
      presentation: 'Brûlures urinaires, écoulement vaginal et gêne pelvienne légère, sans fièvre.',
      context: 'Activité sexuelle récente, sans grossesse ni traitement en cours.',
      symptoms: ['Brûlures urinaires', 'Écoulement vaginal', 'Gêne pelvienne', 'Pas de fièvre'],
      biology: { crp: 12, dfg: 110, transaminases: 'normales', leukocytes: 8000, hemoglobin: 13.0 },
      conditions: [],
      currentMedications: []
    },
    effectiveRegimens: [
      ['azithromycine'],
      ['doxycycline']
    ],
    treatmentDuration: 'Azithromycine 1 g en dose unique ou doxycycline 100 mg deux fois par jour pendant 7 jours.',
    debrief: 'Chlamydia trachomatis est un pathogène intracellulaire non visible classiquement au Gram. La NAAT sur urine ou prélèvement génital est l’examen de référence. Pour une infection non compliquée, l’azithromycine en dose unique ou la doxycycline pendant 7 jours sont des options ; le schéma doit être adapté à la grossesse, aux allergies et aux recommandations locales. Dépister aussi une gonorrhée et les autres IST.'
  }),
  makeChlamydiaVariant({
    id: 'chlamydia-salphingite',
    number: '4B',
    title: 'Salpingite',
    level: 'Avancé',
    duration: '20 minutes',
    introduction: 'Inès, 29 ans, consulte pour des douleurs pelviennes basses, une dyspareunie et un écoulement avec fièvre modérée.',
    pathologyLabel: 'Salpingite',
    diagnosticHypothesis: 'Salpingite : étiologie à déterminer',
    patient: {
      name: 'Inès',
      age: 29,
      sex: 'female',
      skin: 'dark',
      presentation: 'Douleurs pelviennes basses, dyspareunie, écoulement genital et fièvre modérée.',
      context: 'Sans grossesse ni traitement en cours.',
      symptoms: ['Douleurs pelviennes', 'Dyspareunie', 'Écoulement genital', 'Fièvre modérée'],
      biology: { crp: 55, dfg: 95, transaminases: 'normales', leukocytes: 12500, hemoglobin: 12.6 },
      conditions: [],
      currentMedications: []
    },
    effectiveRegimens: [
      ['doxycycline', 'amoxicilline-clavulanate']
    ],
    treatmentDuration: 'Doxycycline + amoxicilline–acide clavulanique ; durée de la salpingite à adapter aux recommandations spécialisées, souvent 14 jours.',
    debrief: 'Pour une salpingite compliquée à Chlamydia trachomatis, le schéma proposé associe doxycycline et amoxicilline–acide clavulanique. La durée et les alternatives doivent être validées selon les recommandations spécialisées et la gravité. Une NAAT confirme l’infection et permet de rechercher une coinfection à Neisseria gonorrhoeae ; une hospitalisation ou un avis gynécologique peut être nécessaire.',
    delayDays: 14
  })
];

export const chlamydiaCase = chlamydiaVariants[0];
