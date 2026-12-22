import test from 'node:test';
import assert from 'node:assert/strict';
import { cases } from '../cases/index.js';
import { diagnostics } from '../data/diagnostics.js';
import { medications } from '../data/medications.js';
import { cabinetArt, medicineBoxArt, microscopeArt, patientArt, pcrArt } from '../src/art.js';

test('les identifiants de cas sont uniques', () => {
  const ids = cases.map((clinicalCase) => clinicalCase.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(cases[0].number, 1);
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

test('les médicaments et diagnostics ont des identifiants uniques', () => {
  const medicationIds = medications.map((medication) => medication.id);
  const diagnosticIds = diagnostics.map((diagnostic) => diagnostic.id);
  assert.equal(new Set(medicationIds).size, medicationIds.length);
  assert.equal(new Set(diagnosticIds).size, diagnosticIds.length);
});

test('les références du premier cas existent dans les catalogues', () => {
  const clinicalCase = cases[0];
  assert.ok(medications.some((medication) => medication.id === clinicalCase.firstLineMedicationId));
  for (const medicationId of Object.keys(clinicalCase.susceptibility)) {
    assert.ok(medications.some((medication) => medication.id === medicationId));
    assert.ok(['sensitive', 'resistant'].includes(clinicalCase.susceptibility[medicationId]));
  }
  for (const diagnostic of diagnostics) {
    for (const prerequisite of diagnostic.requiresAny || []) {
      assert.ok(diagnosticIdsInclude(prerequisite));
    }
  }
});

function diagnosticIdsInclude(id) {
  return diagnostics.some((diagnostic) => diagnostic.id === id);
}

test('les illustrations pixelisées produisent des SVG valides', () => {
  const illustrations = [patientArt(), patientArt('aggrave'), microscopeArt(), pcrArt(), medicineBoxArt(), cabinetArt()];
  for (const illustration of illustrations) {
    assert.match(illustration, /^<svg /);
    assert.match(illustration, /<\/svg>$/);
    assert.doesNotMatch(illustration, /<rect x "/);
  }
});
