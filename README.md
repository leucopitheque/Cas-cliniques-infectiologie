# Labo Infectio

Application web pédagogique et interactive pour travailler des cas cliniques en infectiologie. Le premier cas propose une cystite chez une jeune femme de 30 ans, avec choix des examens, diagnostic, prescription et évolution du patient.

## Lancer l’application

Aucune dépendance externe n’est nécessaire. Node.js 22 ou plus récent est recommandé.

```bash
npm start
```

Ouvrir [http://127.0.0.1:8080](http://127.0.0.1:8080). Le serveur écoute uniquement en local.

## Structure

- `cases/` : un module JavaScript par cas clinique et le registre `index.js`.
- `data/diagnostics.js` : catalogue des méthodes diagnostiques.
- `data/medications.js` : pharmacopée en DCI, classée par classe pharmacologique et classe chimique.
- `src/engine.js` : logique réutilisable des diagnostics, prescriptions et issues.
- `src/main.js` : interface interactive.
- `src/art.js` : illustrations 8-bit.
- `src/styles.css` : présentation rétro.

## Ajouter un cas

Créer un module dans `cases/`, suivre le modèle de `cases/README.md`, puis l’enregistrer dans `cases/index.js`. L’interface et le moteur sont partagés : aucun changement de code n’est nécessaire pour un cas complet.

## Tests

```bash
npm test
```

## Avertissement

Les cas, résultats et sensibilités sont fictifs et destinés à la formation. Ils ne constituent pas un avis ou une recommandation médicale.
