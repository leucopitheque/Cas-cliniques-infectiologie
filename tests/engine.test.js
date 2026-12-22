import test from 'node:test';
import assert from 'node:assert/strict';
import { cystitisCase } from '../cases/cystite.js';
import { getDiagnostic } from '../data/diagnostics.js';
import { getMedication } from '../data/medications.js';
import {
  advanceTime,
  beginDiagnostics,
  confirmDiagnosis,
  createInitialState,
  hasResult,
  performDiagnostic,
  returnToLaboratory,
  selectTreatment,
  setDiagnosis
} from '../src/engine.js';

function diagnosticsState() {
  return beginDiagnostics(createInitialState(cystitisCase));
}

function treatmentState(medicationId, diagnosisId = cystitisCase.diagnosis.correctId) {
  let state = diagnosticsState();
  state = setDiagnosis(state, cystitisCase, diagnosisId);
  state = confirmDiagnosis(state, cystitisCase);
  state = selectTreatment(state, cystitisCase, getMedication(medicationId));
  return state;
}

test('le cas commence sur la présentation du patient', () => {
  const state = createInitialState(cystitisCase);
  assert.equal(state.phase, 'presentation');
  assert.equal(state.caseId, cystitisCase.id);
  assert.equal(state.day, 0);
});

test('l’antibiogramme exige un ECBU ou une culture', () => {
  let state = diagnosticsState();
  state = performDiagnostic(state, cystitisCase, getDiagnostic('antibiogramme'));
  assert.equal(hasResult(state, 'antibiogramme'), false);
  assert.match(state.message, /nécessite d’abord/);

  state = performDiagnostic(state, cystitisCase, getDiagnostic('ecbu'));
  state = performDiagnostic(state, cystitisCase, getDiagnostic('antibiogramme'));
  assert.equal(hasResult(state, 'ecbu'), true);
  assert.equal(hasResult(state, 'antibiogramme'), true);
  assert.match(state.message, /résistante à la fosfomycine/);
});

test('une culture seule permet de réaliser l’antibiogramme', () => {
  let state = diagnosticsState();
  state = performDiagnostic(state, cystitisCase, getDiagnostic('culture'));
  state = performDiagnostic(state, cystitisCase, getDiagnostic('antibiogramme'));
  assert.equal(hasResult(state, 'antibiogramme'), true);
});

test('un examen négatif reste enregistré comme peu contributif', () => {
  let state = diagnosticsState();
  state = performDiagnostic(state, cystitisCase, getDiagnostic('pcr'));
  assert.equal(state.results.length, 1);
  assert.equal(state.results[0].helpful, false);
});

test('le diagnostic exact et un antibiotique sensible guérissent le patient', () => {
  const state = advanceTime(treatmentState('nitrofurantoine'), cystitisCase);
  assert.equal(state.phase, 'outcome');
  assert.equal(state.patientStatus, 'ameliore');
  assert.equal(state.day, cystitisCase.evolution.delayDays);
});

test('la fosfomycine échoue sur la souche résistante', () => {
  const state = advanceTime(treatmentState('fosfomycine'), cystitisCase);
  assert.equal(state.patientStatus, 'aggrave');
  assert.equal(state.history[0].susceptibility, 'resistant');
});

test('un diagnostic erroné aggrave l’évolution même avec un antibiotique sensible', () => {
  const state = advanceTime(treatmentState('nitrofurantoine', 'pyelonephrite'), cystitisCase);
  assert.equal(state.patientStatus, 'aggrave');
  assert.equal(state.history[0].diagnosisCorrect, false);
});

test('un traitement non documenté laisse le patient stable', () => {
  const state = advanceTime(treatmentState('paracetamol'), cystitisCase);
  assert.equal(state.patientStatus, 'stable');
  assert.equal(state.history[0].susceptibility, 'unknown');
});

test('après un échec, le retour au laboratoire permet de refaire le diagnostic et le traitement', () => {
  let state = advanceTime(treatmentState('fosfomycine'), cystitisCase);
  state = returnToLaboratory(state);
  assert.equal(state.phase, 'diagnostics');
  assert.equal(state.diagnosisId, null);
  assert.equal(state.treatmentId, null);

  state = performDiagnostic(state, cystitisCase, getDiagnostic('ecbu'));
  state = performDiagnostic(state, cystitisCase, getDiagnostic('antibiogramme'));
  state = setDiagnosis(state, cystitisCase, cystitisCase.diagnosis.correctId);
  state = confirmDiagnosis(state, cystitisCase);
  state = selectTreatment(state, cystitisCase, getMedication('nitrofurantoine'));
  state = advanceTime(state, cystitisCase);
  assert.equal(state.patientStatus, 'ameliore');
  assert.equal(state.history.length, 2);
});

test('aucun traitement ne peut être prescrit avant la validation du diagnostic', () => {
  let state = diagnosticsState();
  state = selectTreatment(state, cystitisCase, getMedication('fosfomycine'));
  assert.equal(state.phase, 'diagnostics');
  assert.equal(state.treatmentId, null);
});
