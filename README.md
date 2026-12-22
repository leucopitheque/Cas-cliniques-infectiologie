# Labo Infectio

Application web pédagogique et interactive pour travailler des cas cliniques en infectiologie. Les cas proposés couvrent une cystite, une endocardite et une tuberculose pulmonaire. Le joueur observe la pathologie, réalise les examens, identifie le microorganisme puis prescrit une ou plusieurs molécules.

## Lancer le jeu

Ouvrez simplement le fichier `index.html` dans votre navigateur, par double-clic. Aucun Node.js, serveur ou installation n’est nécessaire : le CSS et le JavaScript sont inclus dans ce fichier.

Le fichier `index.html` est généré à partir des sources. Pour les développeurs, après une modification, le régénérer avec :

```bash
npm run build
```

## Structure

- `index.html` : version autonome du jeu, à ouvrir directement.
- `index.template.html` et `build.mjs` : génération du fichier autonome.
- `cases/` : un module JavaScript par cas clinique et le registre `index.js`.
- `data/diagnostics.js` : catalogue des méthodes diagnostiques.
- `data/microorganisms.js` : banque des 19 bactéries du programme, classées par Gram, avec morphologie, catalase, oxydase et infections typiques.
- `data/medications.js` : pharmacopée anti-infectieuse en DCI, avec les antituberculeux.
- `src/engine.js` : logique des examens, du microorganisme et des associations de traitement.
- `src/main.js` : interface interactive.
- `src/art.js` : illustrations 8-bit et patients variés.
- `src/styles.css` : présentation rétro.

## Ajouter un cas

Créer un module dans `cases/`, suivre le modèle de `cases/README.md`, puis l’enregistrer dans `cases/index.js`. Le cas définit une pathologie, le microorganisme correct, les schémas de traitement effectifs et les durées de référence. Régénérer ensuite `index.html` avec `npm run build`.

## Tests

```bash
npm test
```

## Références

- [ESC 2023 — Prise en charge de l’endocardite](https://academic.oup.com/eurheartj/article/44/39/3948/7243107)
- [SPILF/GPIP — Durées des antibiothérapies](https://www.infectiologie.com/UserFiles/File/spilf/atb/info-antibio/info-antibio-dureeatb.pdf)
- [CDC — Traitement de la tuberculose sensible aux médicaments](https://www.cdc.gov/tb/hcp/treatment/tuberculosis-disease.html)
- [CDC — Diagnostic clinique et laboratoire de la tuberculose](https://www.cdc.gov/tb/hcp/testing-diagnosis/clinical-and-laboratory-diagnosis.html)
- [OMS — Schéma 6 mois de la tuberculose sensible](https://tbksp.who.int/en/node/3020)

## Avertissement

Les cas, résultats et sensibilités sont fictifs et destinés à la formation. Ils ne constituent pas un avis médical et ne remplacent pas les recommandations officielles actualisées.
