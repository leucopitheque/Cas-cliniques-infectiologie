# Labo Infectio

Application web pédagogique et interactive pour travailler des cas cliniques en infectiologie. Les cas proposés couvrent plusieurs variantes de cystite, une endocardite, une tuberculose pulmonaire, des infections à Chlamydia trachomatis, une syphilis, une gonorrhée et quatre syndromes méningés. Le joueur observe le patient, réalise les examens, identifie le microorganisme puis prescrit une ou plusieurs molécules.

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
- `data/samples.js` : types de prélèvements (sang, urines, crachat, écouvillons, LCR...).
- `data/diagnostics.js` : catégories d’examens, prélèvements compatibles, coût en euros et délai en heures, dont NFS, bilan bio sur sang, cytologie et biochimie du LCR, et sérologies VDRL/RPR et TPHA.
- `data/patientSafety.js` : données de sécurité simplifiées, contre-indications, interactions et suivis biologiques requis ou optionnels.
- `data/recommendations.js` : livre des recommandations thérapeutiques.
- `data/microorganisms.js` : banque des 19 bactéries du programme, classées par Gram, avec morphologie, catalase, oxydase, infections typiques et fiches enrichies pour les IST.
- `data/medications.js` : pharmacopée anti-infectieuse en DCI, avec les antituberculeux, la pénicilline G, l’amoxicilline–acide clavulanique, les classes pharmacologiques et chimiques, les principaux effets indésirables et leurs sources.
- `src/engine.js` : logique des examens, du microorganisme, des associations de traitement, des coûts, du temps patient, de la sécurité, de l’annulation et du score.
- `src/main.js` : interface interactive, banque de cas et tirage aléatoire.
- `src/art.js` : illustrations 8-bit, patients variés et docteur guide.
- `src/styles.css` : présentation rétro.

La banque contient aussi les cas de Chlamydia trachomatis (infection urogénitale et variante salpingite), de syphilis, de gonorrhée et de méningites à Listeria monocytogenes, Neisseria meningitidis, Streptococcus pneumoniae et Haemophilus influenzae. Pour la syphilis, les examens VDRL/RPR (non tréponémiques) et TPHA (tréponémique) expliquent leurs rôles complémentaires ainsi que les faux positifs et faux négatifs possibles. Les méningites proposent une cytologie et une biochimie du LCR, une coloration, une culture, une PCR ciblée et un antibiogramme brut. Les traitements suivent les schémas indiqués dans les cas et le livre des recommandations ; les sources CDC sont indiquées pour les IST et la tuberculose.

## Coûts, délais et score

L’interface affiche les trois panneaux `Dossier patient`, `Labo` et `Armoire à pharmacie` côte à côte sur grand écran, avec un dossier patient plus compact. Dans le laboratoire, des menus déroulants permettent de choisir le prélèvement puis la catégorie d’examen : biologie moléculaire, analyse du LCR, sérologie, culture, coloration ou autres examens. L’icône et le libellé du choix sélectionné sont rappelés sous chaque menu. La coloration peut être faite directement sur l’échantillon ou sur une culture. L’antibiogramme affiche les résultats bruts S/R/I.

La banque de microorganismes propose une recherche par nom et des filtres par classe. Au survol d’un microorganisme, une infobulle suit la souris et indique ses caractéristiques microbiologiques brutes, sans recommander d’examen. La PCR permet de choisir la cible recherchée et conserve le résultat pour chaque microorganisme. Une croix sur chaque résultat le masque de l’écran sans effacer son coût, son délai ou ses pénalités ; le badge contributif est placé en bas à droite pour rester visible. Au survol d’un médicament, une infobulle suit la souris et indique ses classes pharmacologique et chimique, ses principaux effets indésirables et une source cliquable (ANSM ou CDC pour les antituberculeux). Le bouton `Recommandations` ouvre le livre des schémas thérapeutiques avec ses sources.

Le bouton dé tire un cas au hasard et masque son titre pendant la partie. Le bouton `Choisir` permet de revenir au registre des cas. Le docteur 8-bit Dr Maison présente la symptomatologie et le contexte avec de l’humour cynique, sans révéler le diagnostic. Le bouton `Annuler` restaure la dernière action, y compris les résultats, les coûts et le temps patient. Le diagnostic vrai, l’agent pathogène et la démarche diagnostique et thérapeutique sont expliqués dans le bilan pédagogique final.

Le dossier patient contient sa biologie (leucocytes, hémoglobine, CRP, DFG et transaminases), ses traitements en cours et ses contre-indications. Sur le prélèvement sanguin, la catégorie `Biologie générale` propose une NFS et un bilan bio avec CRP, DFG et transaminases. Les règles de sécurité sont simplifiées pour le jeu : une molécule contre-indiquée ou en interaction est signalée et refusée par le moteur. La nitrofurantoïne et le pivmécillinam n’imposent pas de DFG post-traitement ; leur fonction rénale sert surtout à vérifier les contre-indications et le dosage. Le joueur choisit lui-même les suivis nécessaires, sans suggestion automatique. STP est disponible pour les médicaments à marge thérapeutique étroite comme la vancomycine et la gentamicine. La ceftriaxone n’impose pas de suivi, mais NFS, DFG et transaminases peuvent être choisis en option. Pour la syphilis, VDRL/RPR fait partie du suivi. Le compte rendu pédagogique indique les suivis nécessaires et optionnels après le cas.

Chaque examen a un coût et un délai affichés avant de le réaliser. Un cas peut modifier ces valeurs pour un examen ou un prélèvement particulier. Le temps des examens fait aussi avancer l’horloge du patient : le jour et le temps écoulé sont affichés dans son dossier, mais un diagnostic long ne fait pas aggraver ni échouer le cas. Le score final est calculé sur 100 : chaque erreur coûte 20 points, chaque 50 € d’examens coûte 1 point et chaque 24 h de diagnostic coûte 1 point, avec un plafond de 20 points pour le coût et pour le délai. Les examens peu contributifs, le mauvais microorganisme et la prescription inadaptée comptent comme erreurs.

## Ajouter un cas

Créer un module dans `cases/`, suivre le modèle de `cases/README.md`, puis l’enregistrer dans `cases/index.js`. Le cas définit une pathologie, le microorganisme correct, les schémas de traitement effectifs, les durées de référence et les données du patient (biologie, traitements en cours, contre-indications et contexte). Un module peut exporter plusieurs variantes avec un tableau comme `cystitisVariants` ou `meningitisVariants`, puis le registre les étale ; le bouton dé les inclut automatiquement. Les variantes de méningites utilisent une factory commune et l’examen `cytologie-lcr`, sans modifier le moteur. Régénérer ensuite `index.html` avec `npm run build`.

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
- [CDC — Traitement de la chlamydiose](https://www.cdc.gov/std/treatment-guidelines/chlamydia.htm)
- [CDC — Traitement de la syphilis](https://www.cdc.gov/std/treatment-guidelines/syphilis.htm)
- [CDC — Traitement de la gonorrhée](https://www.cdc.gov/std/treatment-guidelines/gonorrhea.htm)

## Crédit

Made with passion by Hubert Dupont
