import { microorganismResult } from '../data/microorganisms.js';

export const cystitisCase = {
  id: 'cystite-jeune-femme',
  number: 1,
  title: 'Cystite d’une jeune femme',
  level: 'Débutant',
  duration: '10 minutes',
  introduction: 'Léa, 30 ans, consulte pour des brûlures urinaires depuis deux jours. Elle n’a ni fièvre ni douleur lombaire.',
  microorganismId: 'e-coli',
  patient: {
    name: 'Léa',
    age: 30,
    sex: 'female',
    presentation: 'Brûlures en fin de miction, envies fréquentes d’uriner et gêne pelvienne. Pas de fièvre.',
    symptoms: [
      'Brûlures urinaires',
      'Pollakiurie',
      'Gêne pelvienne',
      'Pas de fièvre'
    ]
  },
  diagnosis: {
    correctId: 'cystite-e-coli',
    choices: [
      { id: 'cystite-e-coli', label: 'Cystite à Escherichia coli' },
      { id: 'pyelonephrite', label: 'Pyélonéphrite aiguë' },
      { id: 'uretrite-chlamydia', label: 'Urétrite à Chlamydia' },
      { id: 'candidose', label: 'Candidose vulvovaginale' },
      { id: 'lithiase', label: 'Lithiase urinaire' }
    ]
  },
  diagnostics: {
    'trod-urinaire': {
      result: 'Négatif. Ce test ne confirme pas une infection urinaire.',
      helpful: false
    },
    ecbu: {
      result: 'Leucocyturie importante, nitrites positifs et E. coli à 10⁵ UFC/ml. L’infection urinaire bactérienne est confirmée.',
      helpful: true,
      reveals: ['bacterie']
    },
    hemocultures: {
      result: 'Négatives. Il n’y a pas de bactériémie associée à cette cystite simple.',
      helpful: false
    },
    culture: {
      result: 'Culture positive à E. coli. L’identification bactérienne est confirmée.',
      helpful: true,
      reveals: ['bacterie']
    },
    gram: {
      result: microorganismResult('e-coli', 'gram'),
      helpful: true
    },
    catalase: {
      result: microorganismResult('e-coli', 'catalase'),
      helpful: true
    },
    oxidase: {
      result: microorganismResult('e-coli', 'oxidase'),
      helpful: true
    },
    antibiogramme: {
      result: 'E. coli résistante à la fosfomycine. Sensible à la nitrofurantoïne et au pivmécillinam.',
      helpful: true,
      reveals: ['resistance']
    },
    'observation-directe': {
      result: 'Examen peu contributif sur une urine non colorée.',
      helpful: false
    },
    pcr: {
      result: 'Négatif pour les virus recherchés. La PCR ne répond pas à la question bactérienne.',
      helpful: false
    },
    serologie: {
      result: 'Négative. Elle n’aide pas à diagnostiquer cette cystite.',
      helpful: false
    },
    'ziehl-neelsen': {
      result: 'Négatif. Aucun bacille acido-alcoolo-résistant n’est mis en évidence.',
      helpful: false
    },
    echocardiographie: {
      result: 'Pas de végétation valvulaire ni d’anomalie significative.',
      helpful: false
    }
  },
  susceptibility: {
    fosfomycine: 'resistant',
    nitrofurantoine: 'sensitive',
    pivmecillinam: 'sensitive',
    amoxicilline: 'resistant',
    cefaleaxine: 'resistant'
  },
  evolution: {
    delayDays: 3,
    improved: 'Après 3 jours, les brûlures disparaissent et Léa se sent mieux. Le bon diagnostic et le bon antibiotique ont été choisis.',
    aggravated: 'Après 3 jours, les symptômes persistent ou s’aggravent. Le choix diagnostique ou antibiotique n’était pas adapté.',
    stable: 'Après 3 jours, l’état de Léa ne s’améliore pas. Le traitement choisi ne cible pas efficacement l’infection.'
  },
  debrief: 'Pour une cystite simple de la femme, les recommandations SPILF/GPIP retiennent notamment la fosfomycine trométamol en dose unique, le pivmécillinam ou la nitrofurantoïne. L’ECBU confirme l’infection et l’antibiogramme guide l’adaptation. Cette souche étant résistante à la fosfomycine, un choix empirique peut échouer. Les fluoroquinolones ne sont pas recommandées dans cette indication.'
};
