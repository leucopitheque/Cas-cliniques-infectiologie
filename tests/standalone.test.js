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

function createHarness() {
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
  vm.runInNewContext(inlineScript(), { document, console });
  const click = (action, dataset = {}) => {
    listeners.click({
      target: {
        closest: () => ({ disabled: false, dataset: { action, ...dataset } })
      }
    });
  };
  const input = (id, value) => listeners.input({ target: { id, value } });
  const change = (id, value) => listeners.change({ target: { id, value } });
  return { root, lists, click, input, change };
}

test('index.html est autonome et ne charge aucune ressource externe', () => {
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.doesNotMatch(html, /<link[^>]+stylesheet/i);
  assert.match(html, /<style>[\s\S]*<\/style>/i);
  assert.doesNotMatch(html, /1ère intention/);
  assert.doesNotMatch(html, /Test de catalase|Test d’oxydase/);
  assert.doesNotThrow(() => new vm.Script(inlineScript()));
});

test('le script autonome démarre et affiche les trois cas sans serveur', () => {
  const { root } = createHarness();
  assert.match(root.innerHTML, /LABO INFECTIO/);
  assert.match(root.innerHTML, /Cystite/);
  assert.match(root.innerHTML, /Endocardite/);
  assert.match(root.innerHTML, /Tuberculose/);
});

test('les onglets permettent de changer d’espace de travail', () => {
  const { root, click } = createHarness();
  click('begin');
  assert.match(root.innerHTML, /id="sample-select"/);
  assert.match(root.innerHTML, /id="exam-category-select"/);
  click('switch-workspace', { id: 'patient' });
  assert.match(root.innerHTML, /class="panel patient-panel"/);
  assert.doesNotMatch(root.innerHTML, /class="lab-workspace"/);
  click('switch-workspace', { id: 'pharmacy' });
  assert.match(root.innerHTML, /Armoire à pharmacie/);
  click('switch-workspace', { id: 'lab' });
  assert.match(root.innerHTML, /class="lab-workspace"/);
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
  click('toggle-book');
  assert.match(root.innerHTML, /Livre des recommandations/);
  assert.match(root.innerHTML, /2HRZE\/4HR/);
});
