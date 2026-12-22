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

test('index.html est autonome et ne charge aucune ressource externe', () => {
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.doesNotMatch(html, /<link[^>]+stylesheet/i);
  assert.match(html, /<style>[\s\S]*<\/style>/i);
  assert.doesNotMatch(html, /1ère intention/);
  assert.doesNotMatch(html, /Test de catalase|Test d’oxydase/);
  assert.doesNotThrow(() => new vm.Script(inlineScript()));
});

test('le script autonome démarre et affiche les trois cas sans serveur', () => {
  const root = {
    innerHTML: '',
    addEventListener() {}
  };
  const document = {
    querySelector(selector) {
      assert.equal(selector, '#app');
      return root;
    }
  };
  vm.runInNewContext(inlineScript(), { document, console });
  assert.match(root.innerHTML, /LABO INFECTIO/);
  assert.match(root.innerHTML, /Cystite/);
  assert.match(root.innerHTML, /Endocardite/);
  assert.match(root.innerHTML, /Tuberculose/);
});

test('le parcours prélèvement, examens, antibiogramme, prescription et livre fonctionne', () => {
  const listeners = {};
  const root = {
    innerHTML: '',
    addEventListener(type, callback) {
      listeners[type] = callback;
    }
  };
  const document = {
    querySelector(selector) {
      return selector === '#app' ? root : null;
    }
  };
  vm.runInNewContext(inlineScript(), { document, console });
  const click = (action, id, target) => {
    listeners.click({
      target: {
        closest: () => ({ disabled: false, dataset: { action, id, target } })
      }
    });
  };
  click('begin');
  assert.match(root.innerHTML, /1. Prélèvement/);
  assert.match(root.innerHTML, /2. Examens/);
  assert.match(root.innerHTML, /3. Écran de résultats/);
  assert.match(root.innerHTML, /Biologie moléculaire/);
  click('select-sample', 'urines');
  click('toggle-category', 'culture');
  assert.match(root.innerHTML, /ECBU/);
  click('run-test', 'ecbu');
  assert.match(root.innerHTML, /10⁵/);
  click('run-test', 'antibiogramme');
  assert.match(root.innerHTML, /S\/R\/I/);
  assert.match(root.innerHTML, /Fosfomycine/);
  click('select-microorganism', 'e-coli');
  click('confirm-microorganism');
  assert.match(root.innerHTML, /Prescription/);
  click('toggle-medication', 'nitrofurantoine');
  click('confirm-treatment');
  click('advance');
  assert.match(root.innerHTML, /Score :/);
  assert.match(root.innerHTML, /Compte rendu pédagogique/);
  click('toggle-book');
  assert.match(root.innerHTML, /Livre des recommandations/);
  assert.match(root.innerHTML, /2HRZE\/4HR/);
});
