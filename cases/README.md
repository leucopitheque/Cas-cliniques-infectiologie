# Ajouter un cas clinique

Chaque cas est un module JavaScript dans ce dossier, puis une entrée dans `index.js`.

```js
export const monCas = {
  id: 'identifiant-unique',
  number: 2,
  title: 'Titre du cas',
  level: 'Débutant',
  duration: '10 minutes',
  introduction: 'Presentation du patient.',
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
    }
  },
  firstLineMedicationId: 'fosfomycine',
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
  debrief: 'Explication pédagogique.'
};
```

Les identifiants de diagnostics doivent exister dans `data/diagnostics.js`. Les identifiants de médicaments doivent exister dans `data/medications.js`. La sensibilité peut valoir `sensitive`, `resistant` ou être omise pour un choix non documenté.

Pour enregistrer le cas :

```js
import { cystitisCase } from './cystite.js';
import { monCas } from './mon-cas.js';

export const cases = [cystitisCase, monCas];
```

L’interface, le moteur et la pharmacie sont partagés par tous les cas. Aucun changement de code n’est nécessaire pour ajouter un cas complet. Après l’ajout, régénérer le fichier autonome avec `npm run build`.
