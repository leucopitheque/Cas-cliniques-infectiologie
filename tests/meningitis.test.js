import test from 'node:test';
import assert from 'node:assert/strict';
import { meningitisVariants } from '../cases/meningite.js';
import { getDiagnostic } from '../data/diagnostics.js';
import { getMedication } from '../data/medications.js';
import { getMicroorganism } from '../data/microorganisms.js';
import {
  advanceTime,
  beginDiagnostics,
  confirmMicroorganism,
  confirmTreatment,
  createInitialState,
  getRequiredMonitoring,
  performDiagnostic,
  selectMicroorganism,
  toggleMonitoring,
  toggleTreatment
} from '../src/engine.js';

function outcome(testCase, medicationIds) {
  let state = beginDiagnostics(createInitialState(testCase));
  state = selectMicroorganism(state, testCase, testCase.microorganismId);
  state = confirmMicroorganism(state, testCase);
  for (const medicationId of medicationIds) {
    state = toggleTreatment(state, testCase, getMedication(medicationId));
  }
  for (const monitoringId of getRequiredMonitoring(testCase, state.treatmentIds)) {
    state = toggleMonitoring(state, testCase, monitoringId);
  }
  state = confirmTreatment(state, testCase);
  assert.equal(state.phase, 'evolution', `${testCase.id} : ${medicationIds.join(' + ')}`);
  return advanceTime(state, testCase);
}

test('la gentamicine est orthographiée avec un c dans le catalogue', () => {
  assert.equal(getMedication('gentamicine').dci, 'Gentamicine');
  assert.equal(getMedication('gentamicine').chemicalClass, 'Aminosides');
});

test('les variantes de méningite donnent des résultats LCR bruts et une PCR ciblée', () => {
  assert.deepEqual(
    meningitisVariants.map((clinicalCase) => clinicalCase.microorganismId),
    ['listeria-monocytogenes', 'neisseria-meningitidis', 'streptococcus-pneumoniae', 'haemophilus-influenzae']
  );
  for (const clinicalCase of meningitisVariants) {
    assert.match(clinicalCase.title, /Syndrome méningé/);
    assert.equal(clinicalCase.title.includes(getMicroorganism(clinicalCase.microorganismId).name), false);
    let state = beginDiagnostics(createInitialState(clinicalCase));
    state = performDiagnostic(state, clinicalCase, getDiagnostic('cytologie-lcr'), 'lcr');
    assert.match(state.results[0].result, /LCR : leucocytes/);
    assert.equal(state.results[0].helpful, true);
    state = performDiagnostic(state, clinicalCase, getDiagnostic('gram'), 'lcr');
    assert.match(state.results[1].result, /Gram/);
    state = performDiagnostic(state, clinicalCase, getDiagnostic('pcr'), 'lcr', 'sample', clinicalCase.microorganismId);
    assert.equal(state.results[2].result.includes(getMicroorganism(clinicalCase.microorganismId).name), true);
  }
});

test('les schémas de méningite sont effectifs et les céphalosporines ne traitent pas Listeria', () => {
  for (const clinicalCase of meningitisVariants) {
    for (const regimen of clinicalCase.effectiveRegimens) {
      assert.equal(outcome(clinicalCase, regimen).patientStatus, 'ameliore', `${clinicalCase.id} : ${regimen.join(' + ')}`);
    }
  }
  const listeria = meningitisVariants.find((clinicalCase) => clinicalCase.id === 'meningite-listeria');
  assert.equal(outcome(listeria, ['ceftriaxone']).patientStatus, 'aggrave');
});
