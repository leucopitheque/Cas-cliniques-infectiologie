# Ajouter un cas clinique

Chaque cas est un module JavaScript dans ce dossier, puis une entrée dans `index.js`. Chaque cas doit définir un résultat pour chaque examen de `data/diagnostics.js`.

```js
import { microorganismResult } from '../data/microorganisms.js';

export const monCas = {
  id: 'identifiant-unique',
  number: 3,
  title: 'Titre du cas',
  level: 'Débutant',
  duration: '10 minutes',
  introduction: 'Présentation du patient.',
  microorganismId: 'e-coli',
  patient: {
    name: 'Prénom',
    age: 30,
    sex: 'female',
    presentation: 'Symptomatologie.',
    symptoms: ['Symptôme 1', 'Symptôme 2']
  },
  diagnosis: {
    correctId: 'diagnostic-exact',
    choices: [
      { id: 'diagnostic-exact', label: 'Diagnostic exact' },
      { id: 'autre-diagnostic', label: 'Autre diagnostic' }
    ]
  },
  diagnostics: {
    ecbu: {
      result: 'Résultat de l’examen.',
      helpful: true,
      reveals: ['bacterie']
    },
    gram: {
      result: microorganismResult('e-coli', 'gram'),
      helpful: true
    }
  },
  susceptibility: {
    fosfomycine: 'resistant',
    nitrofurantoine: 'sensitive'
  },
  evolution: {
    delayDays: 3,
    improved: 'Message de guérison.',
    aggravated: 'Message d’aggravation.',
    stable: 'Message d’absence d’amélioration.'
  },
  debrief: 'Explication pédagogique avec les recommandations officielles.'
};
```

Les identifiants de diagnostics doivent exister dans `data/diagnostics.js`, ceux des médicaments dans `data/medications.js` et ceux des microorganismes dans `data/microorganisms.js`. La banque microbiologique centralise la morphologie, la coloration de Gram, la catalase, l’oxydase et les infections typiques. La fonction `microorganismResult` génère les résultats de ces examens. La sensibilité peut valoir `sensitive`, `resistant` ou être omise pour un choix non documenté.

Pour enregistrer le cas :

```js
import { cystitisCase } from './cystite.js';
import { endocarditisCase } from './endocardite.js';
import { monCas } from './mon-cas.js';

export const cases = [cystitisCase, endocarditisCase, monCas];
```

L’interface, le moteur et la pharmacie sont partagés par tous les cas. Après l’ajout, régénérer le fichier autonome avec `npm run build`.
