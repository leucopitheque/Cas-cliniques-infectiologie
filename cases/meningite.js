import { getMicroorganism, microorganismCultureResult, microorganismGramResult } from '../data/microorganisms.js';
import { bloodDiagnostics, defaultDiagnostics, makeAntibiogram, sampleOutcomes } from './utils.js';

function makeMeningitisVariant({
  id,
  number,
  introduction,
  patient,
  microorganismId,
  lcrResult,
  susceptibility,
  antibiogramMedicationIds,
  effectiveRegimens,
  targetMedicationIds,
  treatmentDuration,
  debrief,
  delayDays = 7
}) {
  const microorganism = getMicroorganism(microorganismId);
  const cultureOutcome = {
    result: microorganismCultureResult(microorganismId),
    helpful: true,
    reveals: ['bacterie']
  };
  const gramOutcome = {
    result: microorganismGramResult(microorganismId),
    cultureResult: microorganismGramResult(microorganismId),
    helpful: true
  };
  const pcrOutcome = {
    result: `PCR positive pour ${microorganism.name}.`,
    helpful: true,
    reveals: ['bacterie']
  };
  return {
    id,
    number,
    title: `Syndrome méningé — cas ${number}`,
    level: 'Avancé',
    duration: '20 minutes',
    introduction,
    pathology: { id: 'meningite-bacterienne', label: 'Méningite bactérienne' },
    diagnosticHypothesis: 'Syndrome méningé : étiologie à déterminer',
    microorganismId,
    patient,
    diagnostics: {
      ...defaultDiagnostics(),
      ...bloodDiagnostics(patient, true),
      hemocultures: {
        samples: sampleOutcomes('sang', {
          result: `Hémocultures positives à ${microorganism.name}.`,
          helpful: true,
          reveals: ['bacterie']
        })
      },
      'cytologie-lcr': {
        samples: sampleOutcomes('lcr', {
          result: lcrResult,
          helpful: true
        })
      },
      culture: {
        samples: sampleOutcomes(['sang', 'lcr'], cultureOutcome)
      },
      gram: {
        samples: sampleOutcomes(['sang', 'lcr'], gramOutcome)
      },
      antibiogramme: {
        samples: sampleOutcomes(['sang', 'lcr'], {
          result: 'Antibiogramme réalisé sur la culture.',
          helpful: true,
          reveals: ['resistance']
        })
      },
      'observation-directe': {
        samples: sampleOutcomes('lcr', {
          result: 'LCR trouble.',
          helpful: true
        })
      },
      pcr: {
        samples: sampleOutcomes('lcr', pcrOutcome)
      }
    },
    pcrResults: {
      lcr: {
        [microorganismId]: pcrOutcome
      }
    },
    susceptibility,
    antibiogram: makeAntibiogram(susceptibility, antibiogramMedicationIds),
    effectiveRegimens,
    targetMedicationIds,
    treatmentDuration,
    evolution: {
      delayDays,
      improved: `Après ${delayDays} jours, la fièvre et les céphalées diminuent et ${patient.name} se sent mieux. Le diagnostic et le traitement adapté ont été choisis.`,
      aggravated: `Après ${delayDays} jours, les symptômes persistent ou s’aggravent. Le microorganisme ou l’antibiotique choisi n’était pas adapté.`,
      stable: `Après ${delayDays} jours, l’état de ${patient.name} ne s’améliore pas. Le traitement choisi ne contrôle pas l’infection.`
    },
    debrief
  };
}

export const meningitisVariants = [
  makeMeningitisVariant({
    id: 'meningite-listeria',
    number: '7A',
    introduction: 'Claire, 72 ans, présente une fièvre, des céphalées, une raideur de la nuque et une confusion depuis 24 heures.',
    patient: {
      name: 'Claire',
      age: 72,
      sex: 'female',
      skin: 'light',
      presentation: 'Fièvre, céphalées, raideur de la nuque et confusion depuis 24 heures.',
      context: 'Femme de 72 ans, immunodépression.',
      symptoms: ['Fièvre', 'Céphalées', 'Raideur de la nuque', 'Confusion'],
      biology: { crp: 120, dfg: 85, transaminases: 'normales', leukocytes: 14500, hemoglobin: 12.1 },
      conditions: [],
      currentMedications: []
    },
    microorganismId: 'listeria-monocytogenes',
    lcrResult: 'LCR : leucocytes 850/mm³, polynucléaires 80 %, protéines 1,4 g/L, glucose 1,8 mmol/L.',
    susceptibility: {
      ampicilline: 'sensitive',
      amoxicilline: 'sensitive',
      gentamicine: 'sensitive',
      ceftriaxone: 'resistant',
      cefixime: 'resistant',
      vancomycine: 'sensitive'
    },
    antibiogramMedicationIds: ['ampicilline', 'amoxicilline', 'gentamicine', 'ceftriaxone', 'cefixime', 'vancomycine'],
    effectiveRegimens: [
      ['ampicilline', 'gentamicine'],
      ['amoxicilline', 'gentamicine']
    ],
    targetMedicationIds: ['ampicilline', 'amoxicilline'],
    treatmentDuration: 'Ampicilline ou amoxicilline associée à la gentamicine ; doses et durée à adapter aux recommandations spécialisées et à l’évolution.',
    debrief: 'Listeria monocytogenes est un bacille à Gram positif. Il doit être recherché notamment chez les personnes âgées, immunodéprimées ou enceintes. L’analyse du LCR, la culture et la PCR orientent le diagnostic. Le traitement associe de l’ampicilline ou de l’amoxicilline à la gentamicine ; les céphalosporines seules ne couvrent pas Listeria. La gentamicine impose une surveillance rénale et un suivi STP.'
  }),
  makeMeningitisVariant({
    id: 'meningite-meningocoque',
    number: '7B',
    introduction: 'Noah, 19 ans, présente une fièvre, des céphalées intenses, des vomissements et une éruption petéchiale.',
    patient: {
      name: 'Noah',
      age: 19,
      sex: 'male',
      skin: 'medium',
      presentation: 'Fièvre, céphalées intenses, vomissements et éruption petéchiale.',
      context: 'Homme de 19 ans, sans traitement en cours.',
      symptoms: ['Fièvre', 'Céphalées', 'Vomissements', 'Éruption petéchiale'],
      biology: { crp: 180, dfg: 110, transaminases: 'normales', leukocytes: 16000, hemoglobin: 14.2 },
      conditions: [],
      currentMedications: []
    },
    microorganismId: 'neisseria-meningitidis',
    lcrResult: 'LCR : leucocytes 2 400/mm³, polynucléaires 95 %, protéines 2,1 g/L, glucose 0,9 mmol/L.',
    susceptibility: {
      ceftriaxone: 'sensitive',
      'penicilline-g': 'resistant',
      cefixime: 'resistant',
      ciprofloxacine: 'intermediate'
    },
    antibiogramMedicationIds: ['ceftriaxone', 'penicilline-g', 'cefixime', 'ciprofloxacine'],
    effectiveRegimens: [
      ['ceftriaxone']
    ],
    targetMedicationIds: ['ceftriaxone'],
    treatmentDuration: 'Ceftriaxone IV ; durée adaptée à l’évolution clinique et aux complications.',
    debrief: 'Neisseria meningitidis est un diplocoque à Gram négatif. Le LCR, la culture et la PCR permettent d’identifier le méningocoque. Le ceftriaxone est le traitement de référence ; la pénicilline G ne doit être utilisée que si la sensibilité le confirme. Une éruption petéchiale peut accompagner une méningococcémie. L’isolement et la prophylaxie des contacts sont à discuter dans le bilan final.'
  }),
  makeMeningitisVariant({
    id: 'meningite-pneumocoque',
    number: '7C',
    introduction: 'Élise, 45 ans, consulte pour une fièvre, des céphalées, une raideur de la nuque et une photophobie.',
    patient: {
      name: 'Élise',
      age: 45,
      sex: 'female',
      skin: 'dark',
      presentation: 'Fièvre, céphalées, raideur de la nuque et photophobie.',
      context: 'Femme de 45 ans, sans traitement en cours.',
      symptoms: ['Fièvre', 'Céphalées', 'Raideur de la nuque', 'Photophobie'],
      biology: { crp: 140, dfg: 100, transaminases: 'normales', leukocytes: 15000, hemoglobin: 13.4 },
      conditions: [],
      currentMedications: []
    },
    microorganismId: 'streptococcus-pneumoniae',
    lcrResult: 'LCR : leucocytes 1 600/mm³, polynucléaires 90 %, protéines 1,7 g/L, glucose 1,1 mmol/L.',
    susceptibility: {
      ceftriaxone: 'sensitive',
      'penicilline-g': 'intermediate',
      amoxicilline: 'intermediate',
      cefixime: 'resistant',
      vancomycine: 'sensitive'
    },
    antibiogramMedicationIds: ['ceftriaxone', 'penicilline-g', 'amoxicilline', 'cefixime', 'vancomycine'],
    effectiveRegimens: [
      ['ceftriaxone']
    ],
    targetMedicationIds: ['ceftriaxone'],
    treatmentDuration: 'Ceftriaxone IV ; durée adaptée à l’évolution et aux complications.',
    debrief: 'Streptococcus pneumoniae est un diplocoque à Gram positif. Le diagnostic repose sur l’analyse du LCR, la culture et la biologie moléculaire. Le ceftriaxone est généralement retenu ; la vancomycine peut être discutée en cas de résistance ou de gravité selon les recommandations locales. L’antibiogramme reste indispensable pour adapter le schéma.'
  }),
  makeMeningitisVariant({
    id: 'meningite-haemophilus',
    number: '7D',
    introduction: 'Lucas, 8 ans, présente une fièvre, une somnolence, des vomissements et une raideur de la nuque.',
    patient: {
      name: 'Lucas',
      age: 8,
      sex: 'male',
      skin: 'light',
      presentation: 'Fièvre, somnolence, vomissements et raideur de la nuque.',
      context: 'Enfant de 8 ans, sans traitement en cours.',
      symptoms: ['Fièvre', 'Somnolence', 'Vomissements', 'Raideur de la nuque'],
      biology: { crp: 130, dfg: 115, transaminases: 'normales', leukocytes: 17000, hemoglobin: 12.8 },
      conditions: [],
      currentMedications: []
    },
    microorganismId: 'haemophilus-influenzae',
    lcrResult: 'LCR : leucocytes 1 100/mm³, polynucléaires 85 %, protéines 1,5 g/L, glucose 1,3 mmol/L.',
    susceptibility: {
      ceftriaxone: 'sensitive',
      amoxicilline: 'resistant',
      'penicilline-g': 'resistant',
      cefixime: 'resistant'
    },
    antibiogramMedicationIds: ['ceftriaxone', 'amoxicilline', 'penicilline-g', 'cefixime'],
    effectiveRegimens: [
      ['ceftriaxone']
    ],
    targetMedicationIds: ['ceftriaxone'],
    treatmentDuration: 'Ceftriaxone IV ; durée adaptée à l’évolution clinique et aux complications.',
    debrief: 'Haemophilus influenzae est un coccobacille à Gram négatif. Le LCR, la culture et la PCR permettent l’identification. Le ceftriaxone est le traitement de référence ; l’antibiogramme aide à adapter la prise en charge. La vaccination contre Haemophilus influenzae de type b prévient les formes invasives les plus graves.'
  })
];
