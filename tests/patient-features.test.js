import test from 'node:test';
import assert from 'node:assert/strict';
import { cases, getRandomCase } from '../cases/index.js';
import { getDiagnostic } from '../data/diagnostics.js';
import { getMedication } from '../data/medications.js';
import {
  advanceTime,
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

test('le temps des examens fait avancer le patient sans aggravation et l’annulation restaure l’état', () => {
  const clinicalCase = cases.find((item) => item.id === 'tuberculose-pulmonaire');
  let state = beginDiagnostics(createInitialState(clinicalCase));
  state = performDiagnostic(state, clinicalCase, getDiagnostic('culture'), 'crachat');
  assert.equal(state.patientHours, 504);
  assert.equal(state.day, 21);
  assert.equal(state.patientStatus, 'stable');
  assert.equal(state.errors.some((error) => error.type === 'delay'), false);

  const undone = undoLastAction(state);
  assert.equal(undone.patientHours, 0);
  assert.equal(undone.day, 0);
  assert.equal(undone.patientStatus, 'stable');
  assert.equal(undone.results.length, 0);
  assert.equal(undone.spent, 0);
  assert.equal(undone.message, 'Action annulée.');
});

test('un diagnostic long ne fait pas échouer un cas correctement traité', () => {
  const clinicalCase = cases.find((item) => item.id === 'tuberculose-pulmonaire');
  let state = beginDiagnostics(createInitialState(clinicalCase));
  state = performDiagnostic(state, clinicalCase, getDiagnostic('culture'), 'crachat');
  state = selectMicroorganism(state, clinicalCase, clinicalCase.microorganismId);
  state = confirmMicroorganism(state, clinicalCase);
  for (const medicationId of ['rifampicine', 'isoniazide', 'pyrazinamide', 'ethambutol']) {
    state = toggleTreatment(state, clinicalCase, getMedication(medicationId));
  }
  for (const monitoringId of getRequiredMonitoring(clinicalCase, state.treatmentIds)) {
    state = toggleMonitoring(state, clinicalCase, monitoringId);
  }
  state = confirmTreatment(state, clinicalCase);
  state = advanceTime(state, clinicalCase);
  assert.equal(state.phase, 'outcome');
  assert.equal(state.patientStatus, 'ameliore');
  assert.equal(state.day, 35);
  assert.equal(state.errors.some((error) => error.type === 'delay'), false);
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

test('la nitrofurantoïne et le pivmécillinam n’imposent pas de DFG post-traitement', () => {
  const clinicalCase = cases[0];
  for (const medicationId of ['nitrofurantoine', 'pivmecillinam']) {
    let state = treatmentState(clinicalCase);
    state = toggleTreatment(state, clinicalCase, getMedication(medicationId));
    assert.deepEqual(state.monitoringIds, []);
    assert.deepEqual(getRequiredMonitoring(clinicalCase, state.treatmentIds), []);
    assert.equal(confirmTreatment(state, clinicalCase).phase, 'evolution');
  }
});

test('le suivi STP et les contrôles obligatoires sont à choisir sans suggestion', () => {
  const clinicalCase = cases.find((item) => item.id === 'endocardite-infectieuse');
  let state = treatmentState(clinicalCase);
  state = toggleTreatment(state, clinicalCase, getMedication('vancomycine'));
  assert.deepEqual(state.monitoringIds, []);
  assert.deepEqual(getRequiredMonitoring(clinicalCase, state.treatmentIds), ['nfs', 'dfg', 'stp']);

  const missing = confirmTreatment(state, clinicalCase);
  assert.equal(missing.phase, 'treatment');
  assert.match(missing.message, /Suivi biologique incomplet ou non adapté/);

  for (const monitoringId of ['nfs', 'dfg', 'stp']) {
    state = toggleMonitoring(state, clinicalCase, monitoringId);
  }
  state = toggleMonitoring(state, clinicalCase, 'transaminases');
  const extra = confirmTreatment(state, clinicalCase);
  assert.equal(extra.phase, 'treatment');
  assert.match(extra.message, /Suivi biologique incomplet ou non adapté/);

  state = toggleMonitoring(state, clinicalCase, 'transaminases');
  state = confirmTreatment(state, clinicalCase);
  assert.equal(state.phase, 'evolution');
  const undone = undoLastAction(state);
  assert.equal(undone.phase, 'treatment');
  assert.deepEqual(undone.monitoringIds, ['nfs', 'dfg', 'stp']);
});
