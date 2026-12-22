import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cases } from '../cases/index.js';
import { diagnostics } from '../data/diagnostics.js';
import { medications } from '../data/medications.js';
import { microorganisms, microorganismResult } from '../data/microorganisms.js';
import { cabinetArt, medicineBoxArt, microscopeArt, patientArt, pcrArt } from '../src/art.js';

test('les identifiants et numéros de cas sont uniques et ordonnés', () => {
  const ids = cases.map((clinicalCase) => clinicalCase.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(cases.map((clinicalCase) => clinicalCase.number), [1, 2]);
});

test('chaque cas définit un résultat pour chaque diagnostic du catalogue', () => {
  for (const clinicalCase of cases) {
    for (const diagnostic of diagnostics) {
      assert.ok(clinicalCase.diagnostics[diagnostic.id], `${clinicalCase.id} : ${diagnostic.id}`);
      assert.equal(typeof clinicalCase.diagnostics[diagnostic.id].result, 'string');
      assert.equal(typeof clinicalCase.diagnostics[diagnostic.id].helpful, 'boolean');
    }
  }
});

test('le diagnostic correct appartient aux choix du cas', () => {
  for (const clinicalCase of cases) {
    const ids = clinicalCase.diagnosis.choices.map((choice) => choice.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.includes(clinicalCase.diagnosis.correctId));
  }
});

test('les catalogues ont des identifiants uniques', () => {
  const medicationIds = medications.map((medication) => medication.id);
  const diagnosticIds = diagnostics.map((diagnostic) => diagnostic.id);
  const microorganismIds = microorganisms.map((microorganism) => microorganism.id);
  assert.equal(new Set(medicationIds).size, medicationIds.length);
  assert.equal(new Set(diagnosticIds).size, diagnosticIds.length);
  assert.equal(new Set(microorganismIds).size, microorganismIds.length);
});

test('les références des cas existent dans les catalogues', () => {
  for (const clinicalCase of cases) {
    assert.ok(microorganisms.some((microorganism) => microorganism.id === clinicalCase.microorganismId));
    for (const medicationId of Object.keys(clinicalCase.susceptibility)) {
      assert.ok(medications.some((medication) => medication.id === medicationId));
      assert.ok(['sensitive', 'resistant'].includes(clinicalCase.susceptibility[medicationId]));
    }
  }
  for (const diagnostic of diagnostics) {
    for (const prerequisite of diagnostic.requiresAny || []) {
      assert.ok(diagnostics.some((item) => item.id === prerequisite));
    }
  }
});

test('la banque génère les résultats Gram, catalase et oxydase', () => {
  assert.match(microorganismResult('e-coli', 'gram'), /Gram négatif/);
  assert.match(microorganismResult('pseudomonas-aeruginosa', 'oxidase'), /Positif/);
  assert.match(microorganismResult('chlamydia-trachomatis', 'catalase'), /Non applicable/);
  for (const microorganism of microorganisms) {
    assert.equal(typeof microorganismResult(microorganism.id, 'gram'), 'string');
    assert.equal(typeof microorganismResult(microorganism.id, 'catalase'), 'string');
    assert.equal(typeof microorganismResult(microorganism.id, 'oxidase'), 'string');
  }
});

test('aucun indice de première intention n’est affiché dans l’interface', () => {
  const source = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /1ère intention|firstLineMedicationId/);
});

test('les illustrations pixelisées produisent des SVG valides', () => {
  const illustrations = [patientArt(), patientArt('aggrave'), microscopeArt(), pcrArt(), medicineBoxArt(), cabinetArt()];
  for (const illustration of illustrations) {
    assert.match(illustration, /^<svg /);
    assert.match(illustration, /<\/svg>$/);
    assert.doesNotMatch(illustration, /<rect x "/);
  }
});
