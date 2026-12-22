import test from 'node:test';
import assert from 'node:assert/strict';
import { cystitisCase } from '../cases/cystite.js';
import { endocarditisCase } from '../cases/endocardite.js';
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

function diagnosticsState(testCase = cystitisCase) {
  return beginDiagnostics(createInitialState(testCase));
}

function treatmentState(testCase, medicationId, diagnosisId = testCase.diagnosis.correctId) {
  let state = diagnosticsState(testCase);
  state = setDiagnosis(state, testCase, diagnosisId);
  state = confirmDiagnosis(state, testCase);
  state = selectTreatment(state, testCase, getMedication(medicationId));
  return state;
}

test('le cas commence sur la présentation du patient', () => {
  const state = createInitialState(cystitisCase);
  assert.equal(state.phase, 'presentation');
  assert.equal(state.caseId, cystitisCase.id);
  assert.equal(state.day, 0);
});

test('l’antibiogramme exige une culture ou des hémocultures', () => {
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

test('les hémocultures seules permettent l’antibiogramme d’une endocardite', () => {
  let state = diagnosticsState(endocarditisCase);
  state = performDiagnostic(state, endocarditisCase, getDiagnostic('hemocultures'));
  state = performDiagnostic(state, endocarditisCase, getDiagnostic('antibiogramme'));
  assert.equal(hasResult(state, 'antibiogramme'), true);
  assert.match(state.message, /MRSA/);
});

test('un ECBU négatif n’active pas l’antibiogramme ou les tests biochimiques', () => {
  let state = diagnosticsState(endocarditisCase);
  state = performDiagnostic(state, endocarditisCase, getDiagnostic('ecbu'));
  state = performDiagnostic(state, endocarditisCase, getDiagnostic('antibiogramme'));
  state = performDiagnostic(state, endocarditisCase, getDiagnostic('gram'));
  assert.equal(hasResult(state, 'antibiogramme'), false);
  assert.equal(hasResult(state, 'gram'), false);
});

test('Gram, catalase et oxydase exigent une culture positive', () => {
  let state = diagnosticsState();
  state = performDiagnostic(state, cystitisCase, getDiagnostic('gram'));
  assert.equal(hasResult(state, 'gram'), false);

  state = performDiagnostic(state, cystitisCase, getDiagnostic('ecbu'));
  state = performDiagnostic(state, cystitisCase, getDiagnostic('gram'));
  state = performDiagnostic(state, cystitisCase, getDiagnostic('catalase'));
  state = performDiagnostic(state, cystitisCase, getDiagnostic('oxidase'));
  assert.equal(hasResult(state, 'gram'), true);
  assert.equal(hasResult(state, 'catalase'), true);
  assert.equal(hasResult(state, 'oxidase'), true);
  assert.match(state.message, /Négatif/);
});

test('un examen négatif reste enregistré comme peu contributif', () => {
  let state = diagnosticsState();
  state = performDiagnostic(state, cystitisCase, getDiagnostic('pcr'));
  assert.equal(state.results.length, 1);
  assert.equal(state.results[0].helpful, false);
});

test('le diagnostic exact et un antibiotique sensible guérissent le patient de la cystite', () => {
  const state = advanceTime(treatmentState(cystitisCase, 'nitrofurantoine'), cystitisCase);
  assert.equal(state.phase, 'outcome');
  assert.equal(state.patientStatus, 'ameliore');
  assert.equal(state.day, cystitisCase.evolution.delayDays);
});

test('la fosfomycine échoue sur la souche résistante', () => {
  const state = advanceTime(treatmentState(cystitisCase, 'fosfomycine'), cystitisCase);
  assert.equal(state.patientStatus, 'aggrave');
  assert.equal(state.history[0].susceptibility, 'resistant');
});

test('les fluoroquinolones ne sont pas un choix gagnant pour cette cystite simple', () => {
  const state = advanceTime(treatmentState(cystitisCase, 'ciprofloxacine'), cystitisCase);
  assert.equal(state.patientStatus, 'stable');
  assert.equal(state.history[0].susceptibility, 'unknown');
});

test('un diagnostic erroné aggrave l’évolution même avec un antibiotique sensible', () => {
  const state = advanceTime(treatmentState(cystitisCase, 'nitrofurantoine', 'pyelonephrite'), cystitisCase);
  assert.equal(state.patientStatus, 'aggrave');
  assert.equal(state.history[0].diagnosisCorrect, false);
});

test('un traitement non documenté laisse le patient stable', () => {
  const state = advanceTime(treatmentState(cystitisCase, 'paracetamol'), cystitisCase);
  assert.equal(state.patientStatus, 'stable');
  assert.equal(state.history[0].susceptibility, 'unknown');
});

test('après un échec, le retour au laboratoire permet de refaire le diagnostic et le traitement', () => {
  let state = advanceTime(treatmentState(cystitisCase, 'fosfomycine'), cystitisCase);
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

test('l’endocardite à MRSA guérit avec la vancomycine après hémocultures et échocardiographie', () => {
  let state = diagnosticsState(endocarditisCase);
  state = performDiagnostic(state, endocarditisCase, getDiagnostic('hemocultures'));
  state = performDiagnostic(state, endocarditisCase, getDiagnostic('echocardiographie'));
  state = performDiagnostic(state, endocarditisCase, getDiagnostic('antibiogramme'));
  assert.equal(state.results.find((result) => result.testId === 'echocardiographie').helpful, true);

  state = setDiagnosis(state, endocarditisCase, endocarditisCase.diagnosis.correctId);
  state = confirmDiagnosis(state, endocarditisCase);
  state = selectTreatment(state, endocarditisCase, getMedication('vancomycine'));
  state = advanceTime(state, endocarditisCase);
  assert.equal(state.patientStatus, 'ameliore');
  assert.equal(state.day, endocarditisCase.evolution.delayDays);
});

test('l’oxacilline échoue sur l’endocardite à MRSA', () => {
  const state = advanceTime(treatmentState(endocarditisCase, 'oxacilline'), endocarditisCase);
  assert.equal(state.patientStatus, 'aggrave');
  assert.equal(state.history[0].susceptibility, 'resistant');
});
