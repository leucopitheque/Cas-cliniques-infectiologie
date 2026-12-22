import { getMicroorganism, microorganismCultureResult, microorganismGramResult } from '../data/microorganisms.js';
import { bloodDiagnostics, makeAntibiogram, sampleOutcomes } from './utils.js';

function makeCystitisVariant({
  id,
  number,
  title,
  level = 'Débutant',
  duration = '10 minutes',
  introduction,
  pathologyLabel = 'Cystite aiguë simple',
  diagnosticHypothesis = 'Cystite aiguë probable',
  bloodHelpful = false,
  patient,
  microorganismId,
  antibiogramResult,
  susceptibility,
  effectiveRegimens,
  treatmentDuration,
  debrief,
  delayDays = 3
}) {
  const microorganism = getMicroorganism(microorganismId);
  return {
    id,
    number,
    title,
    level,
    duration,
    family: 'cystite',
    introduction,
    pathology: { id: 'cystite', label: pathologyLabel },
    diagnosticHypothesis,
    microorganismId,
    patient,
    diagnostics: {
      ...bloodDiagnostics(patient, bloodHelpful),
      'trod-urinaire': {
        result: 'Négatif. Ce test ne confirme pas une infection urinaire.',
        helpful: false
      },
      ecbu: {
        result: `Leucocyturie importante, nitrites positifs et ${microorganism.name} à 10⁵ UFC/ml. L’infection urinaire bactérienne est confirmée.`,
        helpful: true,
        reveals: ['bacterie']
      },
      ecbc: {
        result: 'ECBC non indiqué dans ce contexte urinaire.',
        helpful: false
      },
      hemocultures: {
        result: 'Négatives. Il n’y a pas de bactériémie associée à cette cystite.',
        helpful: false
      },
      culture: {
        samples: sampleOutcomes('urines', {
          result: microorganismCultureResult(microorganismId),
          helpful: true,
          reveals: ['bacterie']
        })
      },
      gram: {
        samples: sampleOutcomes('urines', {
          result: microorganismGramResult(microorganismId),
          cultureResult: microorganismGramResult(microorganismId),
          helpful: true
        })
      },
      antibiogramme: {
        samples: sampleOutcomes('urines', {
          result: antibiogramResult,
          helpful: true,
          reveals: ['resistance']
        })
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
      'idr-tuberculine': {
        result: 'IDR non contributive dans ce contexte urinaire.',
        helpful: false
      },
      echocardiographie: {
        result: 'Pas de végétation valvulaire ni d’anomalie significative.',
        helpful: false
      }
    },
    susceptibility,
    antibiogram: makeAntibiogram(susceptibility, ['fosfomycine', 'nitrofurantoine', 'pivmecillinam', 'amoxicilline', 'cefaleaxine', 'ciprofloxacine']),
    effectiveRegimens,
    treatmentDuration,
    evolution: {
      delayDays,
      improved: `Après ${delayDays} jours, les brûlures disparaissent et ${patient.name} se sent mieux. Le bon microorganisme et le bon antibiotique ont été choisis.`,
      aggravated: `Après ${delayDays} jours, les symptômes persistent ou s’aggravent. Le microorganisme ou l’antibiotique choisi n’était pas adapté.`,
      stable: `Après ${delayDays} jours, l’état de ${patient.name} ne s’améliore pas. Le traitement choisi ne cible pas efficacement l’infection.`
    },
    debrief
  };
}

export const cystitisVariants = [
  makeCystitisVariant({
    id: 'cystite-lea-e-coli',
    number: '1A',
    title: 'Cystite — variante A',
    introduction: 'Léa, 30 ans, consulte pour des brûlures urinaires depuis deux jours. Elle n’a ni fièvre ni douleur lombaire.',
    diagnosticHypothesis: 'Cystite aiguë simple probable',
    patient: {
      name: 'Léa',
      age: 30,
      sex: 'female',
      skin: 'light',
      presentation: 'Brûlures en fin de miction, envies fréquentes d’uriner et gêne pelvienne. Pas de fièvre.',
      context: 'Jeune femme de 30 ans, sans traitement en cours ni antécédent rénal ou hépatique signalé.',
      symptoms: ['Brûlures urinaires', 'Pollakiurie', 'Gêne pelvienne', 'Pas de fièvre'],
      biology: { crp: 8, dfg: 105, transaminases: 'normales', leukocytes: 7500, hemoglobin: 13.2 },
      conditions: [],
      currentMedications: [],
      worseningAfterHours: 72
    },
    microorganismId: 'e-coli',
    antibiogramResult: 'E. coli résistante à la fosfomycine. Sensible à la nitrofurantoïne et au pivmécillinam.',
    susceptibility: {
      fosfomycine: 'resistant',
      nitrofurantoine: 'sensitive',
      pivmecillinam: 'sensitive',
      amoxicilline: 'resistant',
      cefaleaxine: 'resistant',
      ciprofloxacine: 'intermediate'
    },
    effectiveRegimens: [
      ['nitrofurantoine'],
      ['pivmecillinam']
    ],
    treatmentDuration: 'Fosfomycine trométamol : dose unique ; nitrofurantoïne ou pivmécillinam : 3 jours.',
    debrief: 'Pour une cystite simple de la femme, les recommandations SPILF/GPIP retiennent notamment la fosfomycine trométamol en dose unique, le pivmécillinam ou la nitrofurantoïne. L’ECBU confirme l’infection et l’antibiogramme guide l’adaptation. Cette souche étant résistante à la fosfomycine, un choix empirique peut échouer. Les fluoroquinolones ne sont pas recommandées dans cette indication.'
  }),
  makeCystitisVariant({
    id: 'cystite-sarah-pseudomonas',
    number: '1B',
    title: 'Cystite — variante B',
    level: 'Intermédiaire',
    duration: '15 minutes',
    introduction: 'Sarah, 24 ans, consulte pour des brûlures urinaires et une pollakiurie après une hospitalisation récente, sans fièvre.',
    pathologyLabel: 'Cystite compliquée à Pseudomonas aeruginosa',
    diagnosticHypothesis: 'Cystite compliquée ou infection associée aux soins probable',
    bloodHelpful: true,
    patient: {
      name: 'Sarah',
      age: 24,
      sex: 'female',
      skin: 'medium',
      presentation: 'Brûlures urinaires et pollakiurie après une hospitalisation récente. Pas de fièvre.',
      context: 'Hospitalisation récente : le risque d’infection à germe multirésistant doit orienter l’examen.',
      symptoms: ['Brûlures urinaires', 'Pollakiurie', 'Infection associée aux soins', 'Pas de fièvre'],
      biology: { crp: 45, dfg: 90, transaminases: 'normales', leukocytes: 12000, hemoglobin: 12.8 },
      conditions: [],
      currentMedications: [],
      worseningAfterHours: 48
    },
    microorganismId: 'pseudomonas-aeruginosa',
    antibiogramResult: 'P. aeruginosa résistante à la fosfomycine et à la nitrofurantoïne, sensible à la ciprofloxacine.',
    susceptibility: {
      fosfomycine: 'resistant',
      nitrofurantoine: 'resistant',
      pivmecillinam: 'resistant',
      ciprofloxacine: 'sensitive'
    },
    effectiveRegimens: [
      ['ciprofloxacine']
    ],
    treatmentDuration: 'Cystite compliquée : antibiotique adapté à l’antibiogramme pendant 7 jours ; ici ciprofloxacine si sensible.',
    debrief: 'Pseudomonas aeruginosa peut provoquer des infections urinaires compliquées, notamment associées aux soins. L’ECBU et l’antibiogramme sont essentiels : le choix dépend de la sensibilité et du contexte. Les fluoroquinolones ne sont pas utilisées pour une cystite simple, mais peuvent être retenues pour une infection compliquée si la souche est sensible.',
    delayDays: 7
  }),
  makeCystitisVariant({
    id: 'cystite-karim-e-coli',
    number: '1C',
    title: 'Cystite — variante C',
    level: 'Intermédiaire',
    duration: '15 minutes',
    introduction: 'Karim, 45 ans, consulte pour des brûlures urinaires et une pollakiurie depuis quatre jours, sans fièvre.',
    pathologyLabel: 'Cystite de l’homme à risque de complication',
    diagnosticHypothesis: 'Cystite de l’homme, infection compliquée probable',
    bloodHelpful: true,
    patient: {
      name: 'Karim',
      age: 45,
      sex: 'male',
      skin: 'dark',
      presentation: 'Brûlures urinaires et pollakiurie depuis quatre jours. Pas de fièvre.',
      context: 'Homme de 45 ans avec une fonction rénale diminuée : vérifier le DFG avant de prescrire.',
      symptoms: ['Brûlures urinaires', 'Pollakiurie', 'Pas de fièvre'],
      biology: { crp: 60, dfg: 35, transaminases: 'normales', leukocytes: 13500, hemoglobin: 14.1 },
      conditions: ['renale-insufficiency'],
      currentMedications: [],
      worseningAfterHours: 48
    },
    microorganismId: 'e-coli',
    antibiogramResult: 'E. coli sensible à la fosfomycine et au pivmécillinam, résistante à la nitrofurantoïne.',
    susceptibility: {
      fosfomycine: 'sensitive',
      pivmecillinam: 'sensitive',
      nitrofurantoine: 'resistant',
      amoxicilline: 'resistant',
      cefaleaxine: 'resistant',
      ciprofloxacine: 'intermediate'
    },
    effectiveRegimens: [
      ['fosfomycine'],
      ['pivmecillinam']
    ],
    treatmentDuration: 'Chez l’homme : fosfomycine trométamol J1-J3-J5 ou autre molécule adaptée à l’antibiogramme pendant 7 jours.',
    debrief: 'Une cystite chez l’homme est considérée comme compliquée : l’ECBU et l’antibiogramme sont systématiques. Les recommandations SPILF/GPIP retiennent la fosfomycine trométamol J1-J3-J5 ou une autre molécule adaptée à l’antibiogramme pendant 7 jours.',
    delayDays: 7
  })
];

export const cystitisCase = cystitisVariants[0];
