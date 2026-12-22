# Ajouter un cas clinique

Chaque cas est un module JavaScript dans ce dossier, puis une entrée dans `index.js`. Chaque cas doit définir un résultat pour chaque examen de `data/diagnostics.js`.

Le joueur connaît la pathologie et doit identifier le microorganisme dans la banque classée. La prescription peut contenir plusieurs molécules ; `effectiveRegimens` décrit les associations qui guériront le patient.

```js
import { microorganismCultureResult, microorganismGramResult } from '../data/microorganisms.js';

export const monCas = {
  id: 'identifiant-unique',
  number: 4,
  title: 'Titre du cas',
  level: 'Débutant',
  duration: '10 minutes',
  introduction: 'Présentation du patient.',
  pathology: { id: 'cystite', label: 'Cystite aiguë simple' },
  microorganismId: 'e-coli',
  patient: {
    name: 'Prénom',
    age: 30,
    sex: 'female',
    skin: 'light',
    presentation: 'Symptomatologie.',
    symptoms: ['Symptôme 1', 'Symptôme 2']
  },
  diagnostics: {
    ecbu: {
      result: 'Résultat de l’examen.',
      helpful: true,
      reveals: ['bacterie']
    },
    culture: {
      result: microorganismCultureResult('e-coli'),
      helpful: true,
      reveals: ['bacterie']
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

Les identifiants de diagnostics doivent exister dans `data/diagnostics.js`, ceux des médicaments dans `data/medications.js` et ceux des microorganismes dans `data/microorganisms.js`. La banque contient les 19 bactéries du programme, classées en Gram négatif, Gram positif et autres colorations ; les groupes virus et parasites sont prêts pour les futurs cas. `microorganismGramResult` et `microorganismCultureResult` génèrent les résultats ; la catalase et l’oxydase sont intégrées à la culture plutôt qu’à des examens séparés. La sensibilité peut valoir `sensitive`, `resistant` ou être omise pour un choix non documenté.

Pour enregistrer le cas :

```js
import { cystitisCase } from './cystite.js';
import { endocarditisCase } from './endocardite.js';
import { tuberculosisCase } from './tuberculose.js';
import { monCas } from './mon-cas.js';

export const cases = [cystitisCase, endocarditisCase, tuberculosisCase, monCas];
```

L’interface, le moteur et la pharmacie sont partagés par tous les cas. Après l’ajout, régénérer le fichier autonome avec `npm run build`.
