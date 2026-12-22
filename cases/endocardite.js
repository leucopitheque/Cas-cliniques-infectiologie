import { microorganismCultureResult, microorganismGramResult } from '../data/microorganisms.js';
import { bloodDiagnostics, defaultDiagnostics, sampleOutcomes } from './utils.js';

const endocarditisPatient = {
  name: 'Marc',
  age: 62,
  sex: 'male',
  skin: 'medium',
  presentation: 'Fièvre depuis une semaine, fatigue, essoufflement et nouveau souffle aortique.',
  context: 'Homme de 62 ans sous warfarine ; le DFG et les transaminases guident la prescription et le suivi.',
  symptoms: [
    'Fièvre',
    'Fatigue',
    'Essoufflement',
    'Nouveau souffle aortique'
  ],
  biology: { crp: 85, dfg: 40, transaminases: 'normales', leukocytes: 14000, hemoglobin: 11.8 },
  conditions: ['renale-insufficiency'],
  currentMedications: ['warfarin']
};

export const endocarditisCase = {
  id: 'endocardite-infectieuse',
  number: 2,
  title: 'Endocardite infectieuse',
  level: 'Avancé',
  duration: '15 minutes',
  introduction: 'Marc, 62 ans, consulte pour une fièvre et une fatigue depuis une semaine. Un nouveau souffle aortique est audible et il se plaint d’essoufflement.',
  pathology: { id: 'endocardite', label: 'Endocardite infectieuse' },
  diagnosticHypothesis: 'Endocardite infectieuse probable',
  microorganismId: 'staphylococcus-aureus',
  patient: endocarditisPatient,
  diagnostics: {
    ...defaultDiagnostics(),
    ...bloodDiagnostics(endocarditisPatient, true),
    'trod-urinaire': {
      result: 'Négatif. Ce test n’explore pas une endocardite.',
      helpful: false
    },
    ecbu: {
      result: 'Négatif. Il n’y a pas d’argument pour une infection urinaire.',
      helpful: false
    },
    ecbc: {
      result: 'ECBC non contributif pour cette endocardite.',
      helpful: false
    },
    hemocultures: {
      result: 'Trois flacons sur trois sont positifs à Staphylococcus aureus. La bactériémie est confirmée.',
      helpful: true,
      reveals: ['bacterie']
    },
    culture: {
      samples: sampleOutcomes('sang', {
        result: microorganismCultureResult('staphylococcus-aureus'),
        helpful: true,
        reveals: ['bacterie']
      })
    },
    gram: {
      samples: sampleOutcomes('sang', {
        result: microorganismGramResult('staphylococcus-aureus'),
        cultureResult: microorganismGramResult('staphylococcus-aureus'),
        helpful: true
      })
    },
    antibiogramme: {
      samples: sampleOutcomes('sang', {
        result: 'Staphylococcus aureus résistant à la méthicilline (MRSA) : résistant à l’oxacilline et sensible à la vancomycine.',
        helpful: true,
        reveals: ['resistance']
      })
    },
    'observation-directe': {
      result: 'Examen peu contributif sans prélèvement cible.',
      helpful: false
    },
    pcr: {
      result: 'Négatif pour les agents viraux recherchés.',
      helpful: false
    },
    serologie: {
      result: 'Négative et non contributive pour ce tableau.',
      helpful: false
    },
    'ziehl-neelsen': {
      result: 'Négatif. Aucun bacille acido-alcoolo-résistant n’est mis en évidence.',
      helpful: false
    },
    'idr-tuberculine': {
      result: 'IDR non contributive pour cette endocardite.',
      helpful: false
    },
    echocardiographie: {
      result: 'Végétation sur la valve aortique avec régurgitation associée. L’atteinte valvulaire est confirmée.',
      helpful: true,
      reveals: ['vegetation']
    }
  },
  susceptibility: {
    oxacilline: 'resistant',
    vancomycine: 'sensitive',
    gentamycine: 'intermediate'
  },
  antibiogram: [
    { medicationId: 'oxacilline', result: 'R' },
    { medicationId: 'vancomycine', result: 'S' },
    { medicationId: 'gentamycine', result: 'I' }
  ],
  effectiveRegimens: [
    ['vancomycine']
  ],
  treatmentDuration: 'Vancomycine : 4 semaines pour une valve native non compliquée selon SPILF/GPIP 2025, à adapter aux complications.',
  evolution: {
    delayDays: 7,
    improved: 'Après 7 jours, la fièvre diminue et Marc se sent mieux. Le diagnostic et le traitement adapté ont été choisis.',
    aggravated: 'Après 7 jours, la fièvre persiste ou s’aggrave. Le microorganisme ou l’antibiotique choisi n’était pas adapté.',
    stable: 'Après 7 jours, l’état de Marc ne s’améliore pas. Le traitement choisi ne contrôle pas l’infection.'
  },
  debrief: 'Les recommandations ESC 2023 recommandent trois séries d’hémocultures avant les antibiotiques si cela ne retarde pas le traitement, puis une échocardiographie transthoracique et souvent œsophagienne. Le diagnostic repose sur les critères de Duke modifiés. Pour une endocardite à MRSA sur valve native, la vancomycine est le traitement de référence. La durée dépend de la valve et des complications ; un avis cardiologique et chirurgical est nécessaire en cas de complication.'
};
