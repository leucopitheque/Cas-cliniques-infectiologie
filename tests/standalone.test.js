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

test('la fenêtre de diagnostic affiche les groupes et permet de valider un microorganisme', () => {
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
  const click = (action, id) => {
    listeners.click({
      target: {
        closest: () => ({ disabled: false, dataset: { action, id } })
      }
    });
  };
  click('begin');
  assert.match(root.innerHTML, /Fenêtre des examens/);
  assert.match(root.innerHTML, /Campylobacter jejuni/);
  assert.match(root.innerHTML, /Gram négatif/);
  assert.match(root.innerHTML, /Virus/);
  click('select-microorganism', 'e-coli');
  click('confirm-microorganism');
  assert.match(root.innerHTML, /Prescription/);
  assert.match(root.innerHTML, /Valider la prescription/);
  click('toggle-medication', 'nitrofurantoine');
  click('confirm-treatment');
  click('advance');
  assert.match(root.innerHTML, /Score :/);
  assert.match(root.innerHTML, /Compte rendu pédagogique/);
});
