import test from 'node:test';
import assert from 'node:assert/strict';
import { cases, getRandomCase } from '../cases/index.js';
import { getDiagnostic } from '../data/diagnostics.js';
import { getMedication } from '../data/medications.js';
import {
  beginDiagnostics,
  confirmMicroorganism,
  confirmTreatment,
  createInitialState,
  getRequiredMonitoring,
  getTreatmentSafetyIssues,
  performDiagnostic,
  selectMicroorganism,
  toggleMonitoring,
  toggleTreatment,
  undoLastAction
} from '../src/engine.js';

function treatmentState(clinicalCase, microorganismId = clinicalCase.microorganismId) {
  let state = beginDiagnostics(createInitialState(clinicalCase));
  state = selectMicroorganism(state, clinicalCase, microorganismId);
  return confirmMicroorganism(state, clinicalCase);
}

test('la banque aléatoire exclut le cas courant et les cas documentent le docteur', () => {
  const first = cases[0];
  const drawn = getRandomCase(() => 0, first.id);
  assert.notEqual(drawn.id, first.id);
  for (const clinicalCase of cases) {
    assert.ok(clinicalCase.patient.context);
    assert.ok(clinicalCase.diagnosticHypothesis);
    assert.ok(clinicalCase.patient.worseningAfterHours > 0);
    assert.ok(Array.isArray(clinicalCase.patient.currentMedications));
    assert.ok(clinicalCase.patient.biology);
  }
});

test('le prélèvement sanguin fournit une NFS et un bilan bio avec les données du patient', () => {
  for (const clinicalCase of cases) {
    let state = beginDiagnostics(createInitialState(clinicalCase));
    state = performDiagnostic(state, clinicalCase, getDiagnostic('nfs'), 'sang');
    state = performDiagnostic(state, clinicalCase, getDiagnostic('bilan-bio'), 'sang');
    assert.match(state.results[0].result, /NFS : leucocytes/);
    assert.match(state.results[1].result, /CRP/);
    assert.match(state.results[1].result, /DFG/);
    assert.match(state.results[1].result, /transaminases/);
  }
});

test('le temps des examens fait avancer le patient et l’annulation restaure l’état', () => {
  const clinicalCase = cases.find((item) => item.id === 'tuberculose-pulmonaire');
  let state = beginDiagnostics(createInitialState(clinicalCase));
  state = performDiagnostic(state, clinicalCase, getDiagnostic('culture'), 'crachat');
  assert.equal(state.patientHours, 504);
  assert.equal(state.day, 21);
  assert.equal(state.delayed, true);
  assert.match(state.clinicalAlert, /état du patient s’aggrave/);
  assert.ok(state.errors.some((error) => error.type === 'delay'));

  const undone = undoLastAction(state);
  assert.equal(undone.patientHours, 0);
  assert.equal(undone.day, 0);
  assert.equal(undone.delayed, false);
  assert.equal(undone.clinicalAlert, null);
  assert.equal(undone.results.length, 0);
  assert.equal(undone.spent, 0);
  assert.equal(undone.message, 'Action annulée.');
});

test('les contre-indications et interactions dépendent des données du patient', () => {
  const karim = cases.find((item) => item.id === 'cystite-karim-e-coli');
  const marc = cases.find((item) => item.id === 'endocardite-infectieuse');
  assert.ok(getTreatmentSafetyIssues(karim, ['nitrofurantoine']).some((issue) => issue.type === 'contraindication'));
  assert.ok(getTreatmentSafetyIssues(marc, ['ciprofloxacine']).some((issue) => issue.type === 'interaction'));

  let state = treatmentState(karim);
  const blocked = toggleTreatment(state, karim, getMedication('nitrofurantoine'));
  assert.deepEqual(blocked.treatmentIds, []);
  assert.match(blocked.message, /Choix impossible/);

  state = treatmentState(marc);
  const interaction = toggleTreatment(state, marc, getMedication('ciprofloxacine'));
  assert.deepEqual(interaction.treatmentIds, []);
  assert.match(interaction.message, /Interaction/);
});

test('le DFG et les transaminases du bilan influencent les contre-indications', () => {
  const clinicalCase = cases[0];
  const renalCase = {
    ...clinicalCase,
    patient: { ...clinicalCase.patient, conditions: [], biology: { ...clinicalCase.patient.biology, dfg: 35 } }
  };
  const liverCase = {
    ...clinicalCase,
    patient: { ...clinicalCase.patient, biology: { ...clinicalCase.patient.biology, transaminases: 'élevées' } }
  };
  assert.ok(getTreatmentSafetyIssues(renalCase, ['nitrofurantoine']).some((issue) => issue.type === 'contraindication'));
  assert.ok(getTreatmentSafetyIssues(liverCase, ['rifampicine']).some((issue) => issue.type === 'contraindication'));
});

test('le suivi biologique recommandé peut être retiré puis rétabli avant validation', () => {
  const clinicalCase = cases.find((item) => item.id === 'cystite-karim-e-coli');
  let state = treatmentState(clinicalCase);
  state = toggleTreatment(state, clinicalCase, getMedication('pivmecillinam'));
  assert.deepEqual(state.monitoringIds, ['dfg']);
  assert.deepEqual(getRequiredMonitoring(clinicalCase, state.treatmentIds), ['dfg']);

  state = toggleMonitoring(state, clinicalCase, 'dfg');
  assert.deepEqual(state.monitoringIds, []);
  const missing = confirmTreatment(state, clinicalCase);
  assert.equal(missing.phase, 'treatment');
  assert.match(missing.message, /Suivi biologique requis : DFG/);

  state = toggleMonitoring(state, clinicalCase, 'dfg');
  state = confirmTreatment(state, clinicalCase);
  assert.equal(state.phase, 'evolution');
  const undone = undoLastAction(state);
  assert.equal(undone.phase, 'treatment');
  assert.deepEqual(undone.monitoringIds, ['dfg']);
});
