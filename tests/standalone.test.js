import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function inlineScript() {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
  assert.equal(scripts.length, 1);
  return scripts[0][1];
}

function createHarness(viewport = {}) {
  const listeners = {};
  const root = {
    innerHTML: '',
    addEventListener(type, callback) {
      listeners[type] = callback;
    }
  };
  const lists = {
    '#microorganism-list': { innerHTML: '' },
    '#medication-list': { innerHTML: '' }
  };
  const document = {
    querySelector(selector) {
      if (selector === '#app') return root;
      return lists[selector] || null;
    }
  };
  vm.runInNewContext(inlineScript(), { document, console, ...viewport });
  const click = (action, dataset = {}) => {
    listeners.click({
      target: {
        closest: () => ({ disabled: false, dataset: { action, ...dataset } })
      }
    });
  };
  const input = (id, value) => listeners.input({ target: { id, value } });
  const change = (id, value) => listeners.change({ target: { id, value } });
  const pointerMove = (target, clientX, clientY) => listeners.pointermove({ target, clientX, clientY });
  return { root, lists, click, input, change, pointerMove };
}

test('index.html est autonome et ne charge aucune ressource externe', () => {
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.doesNotMatch(html, /<link[^>]+stylesheet/i);
  assert.match(html, /<style>[\s\S]*<\/style>/i);
  assert.doesNotMatch(html, /1ère intention/);
  assert.doesNotMatch(html, /Test de catalase|Test d’oxydase/);
  assert.doesNotThrow(() => new vm.Script(inlineScript()));
});

test('le script autonome démarre et affiche la banque de cas sans serveur', () => {
  const { root } = createHarness();
  assert.match(root.innerHTML, /LABO INFECTIO/);
  assert.match(root.innerHTML, /Cystite/);
  assert.match(root.innerHTML, /Endocardite/);
  assert.match(root.innerHTML, /Tuberculose/);
  assert.match(root.innerHTML, /Infection urogénitale/);
  assert.match(root.innerHTML, /Salpingite/);
  assert.match(root.innerHTML, /Syphilis/);
  assert.match(root.innerHTML, /Gonorrhée/);
  assert.match(root.innerHTML, /Syndrome méningé/);
});

test('les trois panneaux sont affichés côte à côte et les choix selected affichent leurs icônes', () => {
  const { root, click, change } = createHarness();
  assert.match(root.innerHTML, /class="panel patient-panel"/);
  assert.match(root.innerHTML, /class="panel lab-panel"/);
  assert.match(root.innerHTML, /Armoire à pharmacie/);
  assert.doesNotMatch(root.innerHTML, /workspace-tabs/);
  click('begin');
  change('sample-select', 'sang');
  assert.match(root.innerHTML, /data-choice="sample"[\s\S]*?🩸/);
  change('sample-select', 'crachat');
  assert.match(root.innerHTML, /data-choice="sample"[\s\S]*?🫁/);
  change('exam-category-select', 'culture');
  assert.match(root.innerHTML, /data-choice="category"[\s\S]*?🫧/);
});

test('l’infobulle des médicaments suit la souris et reste dans la fenêtre', () => {
  const { pointerMove } = createHarness({ innerWidth: 500, innerHeight: 400 });
  const tooltip = { style: {}, offsetWidth: 300, offsetHeight: 120 };
  const item = { querySelector: () => tooltip };
  const target = {
    closest: (selector) => ['.medication-item', '.medication-item, .microorganism-item'].includes(selector) ? item : null
  };
  pointerMove(target, 100, 120);
  assert.equal(tooltip.style.left, '116px');
  assert.equal(tooltip.style.top, '136px');
  pointerMove(target, 490, 390);
  assert.equal(tooltip.style.left, '174px');
  assert.equal(tooltip.style.top, '254px');
});

test('les microorganismes ont une infobulle détaillée qui suit la souris', () => {
  const { root, click, pointerMove } = createHarness({ innerWidth: 500, innerHeight: 400 });
  click('begin');
  assert.match(root.innerHTML, /microorganism-tooltip/);
  assert.match(root.innerHTML, /Morphologie/);
  assert.match(root.innerHTML, /Coloration/);
  assert.doesNotMatch(root.innerHTML, /Infections typiques/);
  const tooltip = { style: {}, offsetWidth: 300, offsetHeight: 120 };
  const item = { querySelector: () => tooltip };
  const target = {
    closest: (selector) => selector === '.medication-item, .microorganism-item' ? item : null
  };
  pointerMove(target, 100, 120);
  assert.equal(tooltip.style.left, '116px');
  assert.equal(tooltip.style.top, '136px');
});

test('le parcours menus, résultats masqués, recherche, prescription et livre fonctionne', () => {
  const { root, lists, click, input, change } = createHarness();
  click('begin');
  change('sample-select', 'urines');
  change('exam-category-select', 'culture');
  assert.match(root.innerHTML, /ECBU/);
  click('run-test', { id: 'ecbu' });
  assert.match(root.innerHTML, /10⁵/);
  click('run-test', { id: 'antibiogramme' });
  assert.match(root.innerHTML, /S\/R\/I/);
  assert.match(root.innerHTML, /Fosfomycine/);

  click('dismiss-result', { index: '0' });
  assert.doesNotMatch(root.innerHTML, /Leucocyturie importante/);
  assert.match(root.innerHTML, /40 €/);

  input('microorganism-search', 'Escherichia');
  assert.match(lists['#microorganism-list'].innerHTML, /Escherichia coli/);
  assert.doesNotMatch(lists['#microorganism-list'].innerHTML, /Campylobacter jejuni/);
  input('microorganism-search', '');
  change('microorganism-filter', 'gram-positif');
  assert.match(lists['#microorganism-list'].innerHTML, /Staphylococcus aureus/);
  assert.doesNotMatch(lists['#microorganism-list'].innerHTML, /Escherichia coli/);
  change('microorganism-filter', 'Tous');

  click('select-microorganism', { id: 'e-coli' });
  click('confirm-microorganism');
  assert.match(root.innerHTML, /Armoire à pharmacie/);
  assert.match(root.innerHTML, /medication-tooltip/);
  assert.match(root.innerHTML, /Effets indésirables/);
  click('toggle-medication', { id: 'nitrofurantoine' });
  assert.match(root.innerHTML, /Sélectionné/);
  click('confirm-treatment');
  assert.match(root.innerHTML, /Traitement prescrit/);
  click('advance');
  assert.match(root.innerHTML, /Score :/);
  assert.match(root.innerHTML, /Compte rendu pédagogique/);
  assert.match(root.innerHTML, /Diagnostic final/);
  click('toggle-book');
  assert.match(root.innerHTML, /Livre des recommandations/);
  assert.match(root.innerHTML, /2HRZE\/4HR/);
});

test('le docteur, le dé aléatoire et l’annulation sont utilisables sans serveur', () => {
  const { root, click } = createHarness();
  assert.match(root.innerHTML, /Dr Maison/);
  assert.match(root.innerHTML, /doctor-joke/);
  assert.match(root.innerHTML, /Made with passion by Hubert Dupont/);
  assert.match(root.innerHTML, /Symptomatologie/);
  assert.match(root.innerHTML, /Contexte/);
  assert.doesNotMatch(root.innerHTML, /Hypothèse diagnostique/);
  click('begin');
  click('undo');
  assert.match(root.innerHTML, /Entrer au laboratoire/);
  click('random-case');
  assert.match(root.innerHTML, /Cas clinique mystère/);
  assert.doesNotMatch(root.innerHTML, /id="case-select"/);
  click('choose-case');
  assert.match(root.innerHTML, /id="case-select"/);
});

test('le laboratoire propose NFS et bilan bio sur le sang avec le badge en pied de résultat', () => {
  const { root, click, change } = createHarness();
  click('begin');
  change('sample-select', 'sang');
  change('exam-category-select', 'biologie-generale');
  assert.match(root.innerHTML, /NFS/);
  assert.match(root.innerHTML, /Bilan bio/);
  click('run-test', { id: 'nfs' });
  assert.match(root.innerHTML, /NFS : leucocytes/);
  assert.match(root.innerHTML, /result-footer[\s\S]*?Peu contributif/);
});

test('le suivi STP est sans suggestion, obligatoire et rappelé dans le compte rendu', () => {
  const { root, click, change } = createHarness();
  change('case-select', 'endocardite-infectieuse');
  click('begin');
  click('select-microorganism', { id: 'staphylococcus-aureus' });
  click('confirm-microorganism');
  click('toggle-medication', { id: 'vancomycine' });
  assert.match(root.innerHTML, /Suivi biologique après traitement/);
  assert.doesNotMatch(root.innerHTML, /Recommandé/);
  assert.match(root.innerHTML, /role="checkbox"[^>]*data-id="stp"|data-id="stp"[^>]*role="checkbox"/);
  click('confirm-treatment');
  assert.match(root.innerHTML, /Suivi biologique incomplet ou non adapté/);
  for (const monitoringId of ['nfs', 'dfg', 'stp']) {
    click('toggle-monitoring', { id: monitoringId });
  }
  click('confirm-treatment');
  assert.match(root.innerHTML, /Traitement prescrit/);
  click('advance');
  assert.match(root.innerHTML, /Suivi biologique nécessaire[\s\S]*?STP/);
});

test('la syphilis propose VDRL et TPHA dans l’interface autonome', () => {
  const { root, click, change } = createHarness();
  change('case-select', 'syphilis-pallidum');
  click('begin');
  change('sample-select', 'sang');
  change('exam-category-select', 'serologie');
  assert.match(root.innerHTML, /VDRL \/ RPR/);
  assert.match(root.innerHTML, /TPHA \/ test tréponémique/);
  click('run-test', { id: 'vdrl' });
  assert.match(root.innerHTML, /VDRL positif, titre 1\/16/);
  click('run-test', { id: 'tpha' });
  assert.match(root.innerHTML, /TPHA positif/);
});

test('la PCR demande une cible et permet de tester la coinfection', () => {
  const { root, click, change } = createHarness();
  change('case-select', 'gonorrhee-neisseria');
  click('begin');
  change('sample-select', 'urines');
  change('exam-category-select', 'biologie-moleculaire');
  assert.match(root.innerHTML, /id="pcr-target-select"/);
  click('run-test', { id: 'pcr' });
  assert.match(root.innerHTML, /Sélectionnez un microorganisme à rechercher par la PCR/);
  change('pcr-target-select', 'neisseria-gonorrhoeae');
  click('run-test', { id: 'pcr' });
  assert.match(root.innerHTML, /Cible PCR : Neisseria gonorrhoeae/);
  change('pcr-target-select', 'chlamydia-trachomatis');
  click('run-test', { id: 'pcr' });
  assert.match(root.innerHTML, /Cible PCR : Chlamydia trachomatis/);
  assert.match(root.innerHTML, /NAAT positive pour Chlamydia trachomatis/);
});

test('le LCR propose la cytologie et la biochimie dans l’interface autonome', () => {
  const { root, click, change } = createHarness();
  change('case-select', 'meningite-listeria');
  click('begin');
  change('sample-select', 'lcr');
  change('exam-category-select', 'lcr');
  assert.match(root.innerHTML, /Cytologie et biochimie du LCR/);
  click('run-test', { id: 'cytologie-lcr' });
  assert.match(root.innerHTML, /protéines/);
  assert.match(root.innerHTML, /glucose/);
});
