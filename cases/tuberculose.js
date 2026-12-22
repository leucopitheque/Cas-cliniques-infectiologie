import { microorganismGramResult } from '../data/microorganisms.js';
import { bloodDiagnostics, defaultDiagnostics, sampleOutcomes } from './utils.js';

const tuberculosisPatient = {
  name: 'Amina',
  age: 29,
  sex: 'female',
  skin: 'dark',
  presentation: 'Toux depuis trois semaines, fièvre, sueurs nocturnes et amaigrissement.',
  context: 'Jeune femme de 29 ans sans traitement en cours ; le bilan sanguin initial doit être interprété avec les examens microbiologiques.',
  symptoms: [
    'Toux prolongée',
    'Fièvre',
    'Sueurs nocturnes',
    'Amaigrissement'
  ],
  biology: { crp: 65, dfg: 100, transaminases: 'normales', leukocytes: 11000, hemoglobin: 11.5 },
  conditions: [],
  currentMedications: []
};

export const tuberculosisCase = {
  id: 'tuberculose-pulmonaire',
  number: 3,
  title: 'Tuberculose pulmonaire',
  level: 'Avancé',
  duration: '20 minutes',
  introduction: 'Amina, 29 ans, consulte pour une toux depuis trois semaines, de la fièvre, des sueurs nocturnes et un amaigrissement.',
  pathology: { id: 'tuberculose-pulmonaire', label: 'Tuberculose pulmonaire' },
  diagnosticHypothesis: 'Tuberculose pulmonaire probable',
  microorganismId: 'mycobacterium-tuberculosis',
  patient: tuberculosisPatient,
  diagnostics: {
    ...defaultDiagnostics(),
    ...bloodDiagnostics(tuberculosisPatient, true),
    'trod-urinaire': {
      result: 'Négatif. Ce test n’explore pas une tuberculose.',
      helpful: false
    },
    ecbu: {
      result: 'Négatif. Il n’y a pas d’argument pour une infection urinaire.',
      helpful: false
    },
    hemocultures: {
      result: 'Négatives. Pas de bactériémie mise en évidence.',
      helpful: false
    },
    ecbc: {
      result: 'ECBC : leucocytes nombreux, pas de bactérie banale identifiée. Une culture mycobactérienne spécifique est nécessaire.',
      helpful: false
    },
    culture: {
      samples: sampleOutcomes('crachat', {
        result: 'Culture sur Lowenstein-Jensen, Coltesos ou gélose au sang, ou Milieu de Middlebrook liquide à 37 °C : croissance lente en plusieurs semaines à Mycobacterium tuberculosis. La culture permet l’antibiogramme.',
        helpful: true,
        reveals: ['bacterie'],
        cost: 80,
        durationHours: 504
      })
    },
    gram: {
      samples: sampleOutcomes('crachat', {
        result: microorganismGramResult('mycobacterium-tuberculosis'),
        cultureResult: microorganismGramResult('mycobacterium-tuberculosis'),
        helpful: false
      })
    },
    antibiogramme: {
      samples: sampleOutcomes('crachat', {
        result: 'M. tuberculosis sensible à la rifampicine, à l’isoniazide, au pyrazinamide et à l’éthambutol.',
        helpful: true,
        reveals: ['resistance']
      })
    },
    'observation-directe': {
      result: 'Examen direct sans coloration non contributif.',
      helpful: false
    },
    pcr: {
      samples: sampleOutcomes('crachat', {
        result: 'PCR ARN16S positive pour une mycobactérie. qPCR / séquençage : identification de M. tuberculosis et sensibilité à la rifampicine.',
        helpful: true,
        reveals: ['bacterie']
      })
    },
    serologie: {
      result: 'Négative. Les tests sérologiques ne confirment pas la tuberculose.',
      helpful: false
    },
    'ziehl-neelsen': {
      samples: sampleOutcomes('crachat', {
        result: 'Positif : bacilles droits légèrement incurvés, BAAR à Ziehl-Neelsen ou auramine.',
        cultureResult: 'Positif : bacilles BAAR à Ziehl-Neelsen ou auramine sur culture.',
        helpful: true,
        reveals: ['baar']
      })
    },
    'idr-tuberculine': {
      result: 'Induration à 72 h. Test indirect : faux positifs possibles avec le BCG ou d’autres mycobactéries, faux négatifs possibles dans la tuberculose miliaire ou l’immunosuppression.',
      helpful: false
    },
    echocardiographie: {
      result: 'Pas de végétation valvulaire.',
      helpful: false
    }
  },
  susceptibility: {
    rifampicine: 'sensitive',
    isoniazide: 'sensitive',
    pyrazinamide: 'sensitive',
    ethambutol: 'sensitive'
  },
  antibiogram: [
    { medicationId: 'rifampicine', result: 'S' },
    { medicationId: 'isoniazide', result: 'S' },
    { medicationId: 'pyrazinamide', result: 'S' },
    { medicationId: 'ethambutol', result: 'S' }
  ],
  effectiveRegimens: [
    ['rifampicine', 'isoniazide', 'pyrazinamide', 'ethambutol']
  ],
  treatmentDuration: '2 mois de rifampicine + isoniazide + pyrazinamide + ethambutol, puis 4 mois de rifampicine + isoniazide (2HRZE/4HR).',
  evolution: {
    delayDays: 14,
    improved: 'Après 14 jours, la toux et la fièvre diminuent et Amina se sent mieux. Le diagnostic et l’association antituberculeuse ont été choisis.',
    aggravated: 'Après 14 jours, les symptômes persistent ou s’aggravent. Le microorganisme ou l’association antituberculeuse choisie n’était pas adaptée.',
    stable: 'Après 14 jours, l’état d’Amina ne s’améliore pas. L’association choisie ne contrôle pas l’infection.'
  },
  debrief: 'Mycobacterium tuberculosis est un pathogène humain exclusif. La primo-infection tuberculinique peut être asymptomatique. La forme pulmonaire est souvent silencieuse au début ; les formes extrapulmonaires peuvent toucher les méninges, les os ou le péricarde, et la forme miliaire correspond à une dissémination hématogène généralisée. La transmission est aérienne par gouttelettes, avec un seuil contaminant bas d’environ 100 bacilles selon les cours. Le diagnostic combine examen direct BAAR à Ziehl-Neelsen ou auramine, culture sur milieux spécifiques avec antibiogramme et biologie moléculaire ARN16S, qPCR ou séquençage. L’IDR à la tuberculine est indirect et peut être faux positif avec le BCG ou d’autres mycobactéries, ou faux négatif dans la tuberculose miliaire ou l’immunosuppression. Des résistances à de nombreux antibiotiques et antiseptiques sont possibles ; l’antibiogramme guide le schéma. Prévention : diagnostic précoce, isolement, EPI et observance. Le BCG, préparé à partir de M. bovis attenué, ne prévient pas la transmission mais réduit les formes graves neurologiques et miliaires de l’enfant.'
};
