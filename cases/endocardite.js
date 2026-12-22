import { microorganismResult } from '../data/microorganisms.js';

export const endocarditisCase = {
  id: 'endocardite-infectieuse',
  number: 2,
  title: 'Endocardite infectieuse',
  level: 'Avancé',
  duration: '15 minutes',
  introduction: 'Claire, 58 ans, consulte pour une fièvre et une fatigue depuis une semaine. Un nouveau souffle aortique est audible et elle se plaint d’essoufflement.',
  microorganismId: 'staphylococcus-aureus',
  patient: {
    name: 'Claire',
    age: 58,
    sex: 'female',
    presentation: 'Fièvre depuis une semaine, fatigue, essoufflement et nouveau souffle aortique.',
    symptoms: [
      'Fièvre',
      'Fatigue',
      'Essoufflement',
      'Nouveau souffle aortique'
    ]
  },
  diagnosis: {
    correctId: 'endocardite-staphylocoque',
    choices: [
      { id: 'endocardite-staphylocoque', label: 'Endocardite à Staphylococcus aureus' },
      { id: 'pneumonie-bacterienne', label: 'Pneumonie bactérienne' },
      { id: 'pyelonephrite', label: 'Pyélonéphrite aiguë' },
      { id: 'endocardite-non-infectieuse', label: 'Endocardite non infectieuse' },
      { id: 'sepsis-urinaire', label: 'Sepsis d’origine urinaire' }
    ]
  },
  diagnostics: {
    'trod-urinaire': {
      result: 'Négatif. Ce test n’explore pas une endocardite.',
      helpful: false
    },
    ecbu: {
      result: 'Négatif. Il n’y a pas d’argument pour une infection urinaire.',
      helpful: false
    },
    hemocultures: {
      result: 'Trois flacons sur trois sont positifs à Staphylococcus aureus. La bactériémie est confirmée.',
      helpful: true,
      reveals: ['bacterie']
    },
    culture: {
      result: 'Culture sanguine positive à Staphylococcus aureus.',
      helpful: true,
      reveals: ['bacterie']
    },
    gram: {
      result: microorganismResult('staphylococcus-aureus', 'gram'),
      helpful: true
    },
    catalase: {
      result: microorganismResult('staphylococcus-aureus', 'catalase'),
      helpful: true
    },
    oxidase: {
      result: microorganismResult('staphylococcus-aureus', 'oxidase'),
      helpful: true
    },
    antibiogramme: {
      result: 'Staphylococcus aureus résistant à la méthicilline (MRSA) : résistant à l’oxacilline et sensible à la vancomycine.',
      helpful: true,
      reveals: ['resistance']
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
    echocardiographie: {
      result: 'Végétation sur la valve aortique avec régurgitation associée. L’atteinte valvulaire est confirmée.',
      helpful: true,
      reveals: ['vegetation']
    }
  },
  susceptibility: {
    oxacilline: 'resistant',
    vancomycine: 'sensitive'
  },
  evolution: {
    delayDays: 7,
    improved: 'Après 7 jours, la fièvre diminue et Claire se sent mieux. Le diagnostic et le traitement adapté ont été choisis.',
    aggravated: 'Après 7 jours, la fièvre persiste ou s’aggrave. Le diagnostic ou l’antibiotique choisi n’était pas adapté.',
    stable: 'Après 7 jours, l’état de Claire ne s’améliore pas. Le traitement choisi ne contrôle pas l’infection.'
  },
  debrief: 'Les recommandations ESC 2023 recommandent trois séries d’hémocultures avant les antibiotiques si cela ne retarde pas le traitement, puis une échocardiographie transthoracique et souvent œsophagienne. Le diagnostic repose sur les critères de Duke modifiés. Pour une endocardite à MRSA sur valve native, la vancomycine est le traitement de référence. La durée dépend de la valve et des complications ; la SPILF/GPIP 2025 indique 4 semaines pour une valve native non compliquée. Un avis cardiologique et chirurgical est nécessaire en cas de complication.'
};
