# Ajouter un cas clinique

Chaque cas est un module JavaScript dans ce dossier, puis une entrée dans `index.js`. Chaque cas doit définir un résultat pour chaque examen de `data/diagnostics.js`, y compris la NFS et le bilan bio sur sang.

Le titre et le dossier restent neutres pendant la partie ; le joueur identifie le microorganisme dans la banque classée. La pathologie et l’agent pathogène sont révélés dans le bilan final. La prescription peut contenir plusieurs molécules ; `effectiveRegimens` décrit les associations qui guériront le patient.

```js
import { microorganismCultureResult, microorganismGramResult } from '../data/microorganisms.js';
import { bloodDiagnostics, defaultDiagnostics } from './utils.js';

const patient = {
  name: 'Prénom',
  age: 30,
  sex: 'female',
  skin: 'light',
  presentation: 'Symptomatologie.',
  context: 'Contexte clinique et traitements en cours.',
  symptoms: ['Symptôme 1', 'Symptôme 2'],
  biology: {
    crp: 8,
    dfg: 105,
    transaminases: 'normales',
    leukocytes: 7500,
    hemoglobin: 13.2
  },
  conditions: [],
  currentMedications: []
};

export const monCas = {
  id: 'identifiant-unique',
  number: '1D',
  title: 'Titre du cas',
  level: 'Débutant',
  duration: '10 minutes',
  introduction: 'Présentation du patient.',
  pathology: { id: 'cystite', label: 'Cystite aiguë simple' },
  microorganismId: 'e-coli',
  patient,
  diagnostics: {
    ...defaultDiagnostics(),
    ...bloodDiagnostics(patient, true),
    ecbu: {
      result: 'Résultat de l’examen.',
      helpful: true,
      reveals: ['bacterie']
    },
    culture: {
      result: microorganismCultureResult('e-coli'),
      helpful: true,
      reveals: ['bacterie'],
      cost: 30,
      durationHours: 48
    },
    gram: {
      result: microorganismGramResult('e-coli'),
      helpful: true
    }
  },
  susceptibility: {
    fosfomycine: 'resistant',
    nitrofurantoine: 'sensitive'
  },
  effectiveRegimens: [
    ['nitrofurantoine']
  ],
  monitoring: [],
  treatmentDuration: 'Nitrofurantoïne : 3 jours.',
  evolution: {
    delayDays: 3,
    improved: 'Message de guérison.',
    aggravated: 'Message d’aggravation.',
    stable: 'Message d’absence d’amélioration.'
  },
  debrief: 'Explication pédagogique avec les recommandations officielles et les durées.'
};
```

Les identifiants de diagnostics doivent exister dans `data/diagnostics.js`, ceux des médicaments dans `data/medications.js` et ceux des microorganismes dans `data/microorganisms.js`. La banque contient les 19 bactéries du programme, classées en Gram négatif, Gram positif et autres colorations ; les groupes virus et parasites sont prêts pour les futurs cas. `microorganismGramResult` et `microorganismCultureResult` génèrent les résultats ; la catalase et l’oxydase sont intégrées à la culture plutôt qu’à des examens séparés. La sensibilité peut valoir `sensitive`, `resistant`, `intermediate` ou être omise pour un choix non documenté.

`bloodDiagnostics(patient, helpful)` génère la NFS et le bilan bio à partir des valeurs biologiques du patient. `defaultDiagnostics()` fournit un résultat non contributif pour les examens sans intérêt dans le cas ; les résultats spécifiques sont ensuite surchargés. Les valeurs de `dfg` et de `transaminases` peuvent aussi activer les contre-indications simplifiées définies dans `data/patientSafety.js`. Les traitements en cours sont utilisés pour détecter les interactions. Le temps des examens avance l’horloge du patient sans provoquer d’aggravation liée au délai. Le suivi biologique est choisi par le joueur sans suggestion automatique ; les contrôles requis sont définis par les règles de `data/patientSafety.js` et le champ `monitoring` du cas, doivent être indiqués pour valider la prescription et sont rappelés dans le compte rendu pédagogique.

Les cas de syphilis utilisent `vdrl` pour le test non tréponémique VDRL/RPR et `tpha` pour le test tréponémique. Les résultats restent bruts pendant la partie ; le `debrief` final doit expliquer l’intérêt complémentaire des deux tests et les possibilités de faux positifs ou faux négatifs. Les cas de Chlamydia et de gonorrhée utilisent la NAAT sur urine ou prélèvement endo-cervical ; la gonorrhée peut aussi utiliser la culture et l’antibiogramme sur prélèvement génital.

Pour un résultat dépendant du prélèvement, utilisez `sampleOutcomes` depuis `cases/utils.js`. Pour l’antibiogramme brut, définissez `antibiogram` avec des entrées `{ medicationId, result: 'S' | 'R' | 'I' }`, ou utilisez `makeAntibiogram`. Les colorations de Gram et de Ziehl-Neelsen acceptent `target: 'sample'` pour un examen direct ou `target: 'culture'` pour une coloration sur culture ; `cultureResult` permet de fournir le résultat de cette seconde situation.

Pour une méningite, utilisez le prélèvement `lcr` et l’examen `cytologie-lcr` pour afficher les leucocytes, les polynucléaires, les protéines et le glucose sans interprétation. `cases/meningite.js` montre une factory commune pour plusieurs variantes ; les résultats de culture, de Gram, de PCR et d’antibiogramme restent bruts pendant la partie.

Pour une PCR, le joueur choisit la cible dans la liste des microorganismes. Définissez `pcrResults[sampleId][microorganismId]` avec `result`, `helpful` et éventuellement `reveals` pour les résultats positifs ou les résultats négatifs cliniquement utiles. Sans entrée pour la cible choisie, le moteur retourne une NAAT négative non contributive. Les résultats restent bruts pendant la partie ; les explications diagnostiques vont dans `debrief`.

Pour enregistrer le cas :

```js
import { cystitisVariants } from './cystite.js';
import { endocarditisCase } from './endocardite.js';
import { tuberculosisCase } from './tuberculose.js';
import { chlamydiaVariants } from './chlamydia.js';
import { syphilisCase } from './syphilis.js';
import { gonorrheaCase } from './gonorrhea.js';
import { meningitisVariants } from './meningite.js';
import { monCas } from './mon-cas.js';

export const cases = [
  ...cystitisVariants,
  endocarditisCase,
  tuberculosisCase,
  ...chlamydiaVariants,
  syphilisCase,
  gonorrheaCase,
  ...meningitisVariants,
  monCas
];
```

L’interface, le moteur et la pharmacie sont partagés par tous les cas. Le registre alimente le sélecteur et le bouton dé ; en mode aléatoire, le titre du cas est masqué. Les panneaux `Dossier patient`, `Labo` et `Armoire à pharmacie` sont affichés ensemble, avec les menus de prélèvement et d’examen, les icônes des choix sélectionnés, la recherche de microorganismes et les infobulles qui suivent la souris. Dr Maison présente le contexte avec de l’humour cynique, sans révéler le diagnostic. La PCR permet de choisir sa cible. Le bouton `Annuler` restaure la dernière action. Le diagnostic vrai et la démarche diagnostique et thérapeutique sont réservés au bilan pédagogique final.

Un module peut exporter un tableau de variantes et le registre les étaler avec `...`. Les résultats d’examens peuvent aussi définir `cost` et `durationHours` pour remplacer les valeurs du catalogue. Après l’ajout, régénérer le fichier autonome avec `npm run build`.
