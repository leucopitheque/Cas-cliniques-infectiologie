import test from 'node:test';
import assert from 'node:assert/strict';
import { getCase } from '../cases/index.js';
import { getDiagnostic } from '../data/diagnostics.js';
import { getMedication } from '../data/medications.js';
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

function treatmentState(testCase, medicationIds) {
  let state = beginDiagnostics(createInitialState(testCase));
  state = selectMicroorganism(state, testCase, testCase.microorganismId);
  state = confirmMicroorganism(state, testCase);
  for (const medicationId of medicationIds) {
    state = toggleTreatment(state, testCase, getMedication(medicationId));
  }
  for (const monitoringId of getRequiredMonitoring(testCase, state.treatmentIds)) {
    state = toggleMonitoring(state, testCase, monitoringId);
  }
  return confirmTreatment(state, testCase);
}

function outcome(testCase, medicationIds) {
  return advanceTime(treatmentState(testCase, medicationIds), testCase);
}

test('la syphilis combine VDRL et TPHA avec leurs limites d’interprétation', () => {
  const clinicalCase = getCase('syphilis-pallidum');
  let state = beginDiagnostics(createInitialState(clinicalCase));
  state = performDiagnostic(state, clinicalCase, getDiagnostic('vdrl'), 'sang');
  state = performDiagnostic(state, clinicalCase, getDiagnostic('tpha'), 'sang');
  assert.match(state.results[0].result, /VDRL positif/);
  assert.match(state.results[0].result, /faux positif/);
  assert.match(state.results[0].result, /faux négatif/);
  assert.match(state.results[1].result, /TPHA positif/);
  assert.match(state.results[1].result, /après guérison/);
  assert.match(clinicalCase.debrief, /VDRL\/RPR négatif avec TPHA positif/);

  const treated = outcome(clinicalCase, ['penicilline-g']);
  assert.equal(treated.patientStatus, 'ameliore');
  assert.deepEqual(treated.monitoringIds, ['serologie']);
});

test('les deux schémas de Chlamydia non compliqué guérissent', () => {
  const clinicalCase = getCase('chlamydia-urogenitale');
  for (const regimen of [['azithromycine'], ['doxycycline']]) {
    assert.equal(outcome(clinicalCase, regimen).patientStatus, 'ameliore');
  }
  let state = beginDiagnostics(createInitialState(clinicalCase));
  state = performDiagnostic(state, clinicalCase, getDiagnostic('pcr'), 'urines');
  assert.match(state.results[0].result, /NAAT positive pour Chlamydia trachomatis/);
});

test('la salpingite à Chlamydia nécessite l’association doxycycline et amoxicilline–clavulanate', () => {
  const clinicalCase = getCase('chlamydia-salphingite');
  const treated = outcome(clinicalCase, ['doxycycline', 'amoxicilline-clavulanate']);
  assert.equal(treated.patientStatus, 'ameliore');
  assert.deepEqual(treated.monitoringIds, ['nfs']);
  assert.equal(outcome(clinicalCase, ['doxycycline']).patientStatus, 'stable');
});

test('la gonorrhée guérit avec ceftriaxone ou cefixime et une couverture Chlamydia', () => {
  const clinicalCase = getCase('gonorrhee-neisseria');
  for (const regimen of clinicalCase.effectiveRegimens) {
    assert.equal(outcome(clinicalCase, regimen).patientStatus, 'ameliore');
  }
  assert.equal(outcome(clinicalCase, ['ceftriaxone']).patientStatus, 'stable');
});

test('la culture et l’antibiogramme du gonocoque restent disponibles sur prélèvement génital', () => {
  const clinicalCase = getCase('gonorrhee-neisseria');
  let state = beginDiagnostics(createInitialState(clinicalCase));
  state = performDiagnostic(state, clinicalCase, getDiagnostic('culture'), 'endo-cervical');
  state = performDiagnostic(state, clinicalCase, getDiagnostic('antibiogramme'), 'endo-cervical');
  assert.match(state.results[0].result, /Neisseria gonorrhoeae/);
  assert.match(state.results[1].result, /ceftriaxone/);
  assert.ok(state.results[1].antibiogram.length > 0);
});
