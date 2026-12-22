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
  assert.doesNotThrow(() => new vm.Script(inlineScript()));
});

test('le script autonome démarre et affiche le jeu sans serveur', () => {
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
});
