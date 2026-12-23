import test from 'node:test';
import assert from 'node:assert/strict';
import { cystitisCase, cystitisVariants } from '../cases/cystite.js';
import { endocarditisCase } from '../cases/endocardite.js';
import { tuberculosisCase } from '../cases/tuberculose.js';
import { getDiagnostic } from '../data/diagnostics.js';
import { getMedication } from '../data/medications.js';
import {
  advanceTime,
  beginDiagnostics,
  confirmMicroorganism,
  confirmTreatment,
  createInitialState,
  dismissResult,
  getRequiredMonitoring,
  hasResult,
  performDiagnostic,
  returnToLaboratory,
  selectMicroorganism,
  selectSample,
  toggleMonitoring,
  toggleTreatment
} from '../src/engine.js';

function diagnosticsState(testCase = cystitisCase) {
  return beginDiagnostics(createInitialState(testCase));
}

function selectRequiredMonitoring(state, testCase) {
  for (const monitoringId of getRequiredMonitoring(testCase, state.treatmentIds)) {
    state = toggleMonitoring(state, testCase, monitoringId);
  }
  return state;
}

function treatmentState(testCase, medicationIds, microorganismId = testCase.microorganismId) {
  let state = diagnosticsState(testCase);
  state = selectMicroorganism(state, testCase, microorganismId);
  state = confirmMicroorganism(state, testCase);
  for (const medicationId of medicationIds) {
    state = toggleTreatment(state, testCase, getMedication(medicationId));
  }
  state = selectRequiredMonitoring(state, testCase);
  state = confirmTreatment(state, testCase);
  return state;
}

test('le cas commence sur la présentation du patient', () => {
  const state = createInitialState(cystitisCase);
  assert.equal(state.phase, 'presentation');
  assert.equal(state.caseId, cystitisCase.id);
  assert.equal(state.selectedMicroorganismId, null);
  assert.deepEqual(state.treatmentIds, []);
  assert.equal(state.spent, 0);
  assert.equal(state.timeSpent, 0);
  assert.deepEqual(state.errors, []);
  assert.equal(state.score, null);
});

test('les examens accumulent leur coût et leur délai', () => {
  let state = diagnosticsState();
  state = performDiagnostic(state, cystitisCase, getDiagnostic('ecbu'));
  assert.equal(state.spent, 15);
  assert.equal(state.timeSpent, 24);
  state = performDiagnostic(state, cystitisCase, getDiagnostic('antibiogramme'));
  assert.equal(state.spent, 40);
  assert.equal(state.timeSpent, 48);
  assert.equal(state.results[0].cost, 15);
});

test('masquer un résultat ne change ni les examens, ni les coûts, ni les erreurs', () => {
  let state = diagnosticsState();
  state = performDiagnostic(state, cystitisCase, getDiagnostic('pcr'), null, 'sample', 'e-coli');
  const before = state;
  state = dismissResult(state, 0);
  assert.equal(state.results.length, 1);
  assert.equal(state.spent, before.spent);
  assert.equal(state.timeSpent, before.timeSpent);
  assert.deepEqual(state.errors, before.errors);
  assert.deepEqual(state.dismissedResultIndexes, [0]);
  assert.equal(dismissResult(state, 99), state);
});

test('le score récompense une démarche ciblée', () => {
  let state = diagnosticsState();
  state = performDiagnostic(state, cystitisCase, getDiagnostic('ecbu'));
  state = selectMicroorganism(state, cystitisCase, cystitisCase.microorganismId);
  state = confirmMicroorganism(state, cystitisCase);
  state = toggleTreatment(state, cystitisCase, getMedication('nitrofurantoine'));
  state = selectRequiredMonitoring(state, cystitisCase);
  state = confirmTreatment(state, cystitisCase);
  state = advanceTime(state, cystitisCase);
  assert.equal(state.patientStatus, 'ameliore');
  assert.equal(state.score.errorPenalty, 0);
  assert.equal(state.score.score, 99);
});

test('le score pénalise un examen peu contributif et son coût', () => {
  let state = diagnosticsState();
  state = performDiagnostic(state, cystitisCase, getDiagnostic('pcr'), null, 'sample', 'e-coli');
  state = selectMicroorganism(state, cystitisCase, cystitisCase.microorganismId);
  state = confirmMicroorganism(state, cystitisCase);
  state = toggleTreatment(state, cystitisCase, getMedication('nitrofurantoine'));
  state = selectRequiredMonitoring(state, cystitisCase);
  state = confirmTreatment(state, cystitisCase);
  state = advanceTime(state, cystitisCase);
  assert.equal(state.patientStatus, 'ameliore');
  assert.equal(state.score.errorPenalty, 20);
  assert.equal(state.score.costPenalty, 1);
  assert.equal(state.score.score, 79);
  assert.match(state.score.explanation, /PCR/);
});

test('la culture de tuberculose utilise son délai spécifique', () => {
  let state = diagnosticsState(tuberculosisCase);
  state = performDiagnostic(state, tuberculosisCase, getDiagnostic('culture'));
  assert.equal(state.spent, 80);
  assert.equal(state.timeSpent, 504);
});

test('un ECBU négatif n’active pas l’antibiogramme ni la coloration sur culture', () => {
  let state = diagnosticsState(endocarditisCase);
  state = performDiagnostic(state, endocarditisCase, getDiagnostic('ecbu'));
  state = performDiagnostic(state, endocarditisCase, getDiagnostic('antibiogramme'));
  state = performDiagnostic(state, endocarditisCase, getDiagnostic('gram'), null, 'culture');
  assert.equal(hasResult(state, 'antibiogramme'), false);
  assert.equal(hasResult(state, 'gram', null, 'culture'), false);
});

test('la coloration de Gram directe ne nécessite pas de culture', () => {
  let state = diagnosticsState();
  state = performDiagnostic(state, cystitisCase, getDiagnostic('gram'), 'urines', 'sample');
  assert.equal(hasResult(state, 'gram', 'urines', 'sample'), true);
});

test('une culture positive permet l’antibiogramme et Gram', () => {
  let state = diagnosticsState();
  state = performDiagnostic(state, cystitisCase, getDiagnostic('ecbu'));
  state = performDiagnostic(state, cystitisCase, getDiagnostic('antibiogramme'));
  state = performDiagnostic(state, cystitisCase, getDiagnostic('gram'), 'urines', 'culture');
  assert.equal(hasResult(state, 'antibiogramme'), true);
  assert.equal(hasResult(state, 'gram', 'urines', 'culture'), true);
  assert.match(state.message, /Gram négatif/);
});

test('une culture seule permet l’antibiogramme', () => {
  let state = diagnosticsState();
  state = performDiagnostic(state, cystitisCase, getDiagnostic('culture'));
  state = performDiagnostic(state, cystitisCase, getDiagnostic('antibiogramme'));
  assert.equal(hasResult(state, 'antibiogramme'), true);
});

test('les hémocultures positives permettent l’antibiogramme d’une endocardite', () => {
  let state = diagnosticsState(endocarditisCase);
  state = performDiagnostic(state, endocarditisCase, getDiagnostic('hemocultures'));
  state = performDiagnostic(state, endocarditisCase, getDiagnostic('antibiogramme'));
  assert.equal(hasResult(state, 'antibiogramme'), true);
  assert.match(state.message, /Antibiogramme réalisé sur la culture/);
  assert.deepEqual(state.results.at(-1).antibiogram.map((item) => item.result), ['R', 'S', 'I']);
});

test('les examens sans prélèvement ignorent le prélèvement sélectionné', () => {
  let state = diagnosticsState();
  state = selectSample(state, 'urines');
  state = performDiagnostic(state, cystitisCase, getDiagnostic('echocardiographie'));
  assert.equal(state.results[0].sampleId, null);
  assert.equal(state.results[0].sampleLabel, 'Sans prélèvement');
});

test('un examen négatif reste enregistré comme peu contributif', () => {
  let state = diagnosticsState();
  state = performDiagnostic(state, cystitisCase, getDiagnostic('pcr'), null, 'sample', 'e-coli');
  assert.equal(state.results.length, 1);
  assert.equal(state.results[0].helpful, false);
});

test('la nitrofurantoïne guérit la cystite avec le bon microorganisme', () => {
  const state = advanceTime(treatmentState(cystitisCase, ['nitrofurantoine']), cystitisCase);
  assert.equal(state.phase, 'outcome');
  assert.equal(state.patientStatus, 'ameliore');
  assert.equal(state.history[0].regimenMatches, true);
});

test('le pivmécillinam est une alternative effective pour la cystite', () => {
  const state = advanceTime(treatmentState(cystitisCase, ['pivmecillinam']), cystitisCase);
  assert.equal(state.patientStatus, 'ameliore');
});

test('la fosfomycine échoue sur la souche résistante', () => {
  const state = advanceTime(treatmentState(cystitisCase, ['fosfomycine']), cystitisCase);
  assert.equal(state.patientStatus, 'aggrave');
  assert.equal(state.history[0].hasResistant, true);
});

test('les fluoroquinolones ne sont pas un choix gagnant pour cette cystite simple', () => {
  const state = advanceTime(treatmentState(cystitisCase, ['ciprofloxacine']), cystitisCase);
  assert.equal(state.patientStatus, 'stable');
  assert.equal(state.history[0].regimenMatches, false);
});

test('un mauvais microorganisme aggrave l’évolution même avec un antibiotique actif', () => {
  const state = advanceTime(treatmentState(cystitisCase, ['nitrofurantoine'], 'pseudomonas-aeruginosa'), cystitisCase);
  assert.equal(state.patientStatus, 'aggrave');
  assert.equal(state.history[0].microorganismCorrect, false);
});

test('le score compte les erreurs de microorganisme et de prescription', () => {
  const wrongMicroorganism = advanceTime(treatmentState(cystitisCase, ['nitrofurantoine'], 'pseudomonas-aeruginosa'), cystitisCase);
  assert.equal(wrongMicroorganism.score.errorPenalty, 20);

  const wrongTreatment = advanceTime(treatmentState(cystitisCase, ['fosfomycine']), cystitisCase);
  assert.equal(wrongTreatment.score.errorPenalty, 20);

  const both = advanceTime(treatmentState(cystitisCase, ['fosfomycine'], 'pseudomonas-aeruginosa'), cystitisCase);
  assert.equal(both.score.errorPenalty, 40);
});

test('un anti-infectieux non documenté laisse le patient stable', () => {
  const state = advanceTime(treatmentState(cystitisCase, ['fluconazole']), cystitisCase);
  assert.equal(state.patientStatus, 'stable');
});

test('après un échec, le retour au laboratoire réinitialise microorganisme et prescription', () => {
  let state = advanceTime(treatmentState(cystitisCase, ['fosfomycine']), cystitisCase);
  state = returnToLaboratory(state);
  assert.equal(state.phase, 'diagnostics');
  assert.equal(state.selectedMicroorganismId, null);
  assert.deepEqual(state.treatmentIds, []);
});

test('aucun traitement ne peut être sélectionné avant la validation du microorganisme', () => {
  let state = diagnosticsState();
  state = toggleTreatment(state, cystitisCase, getMedication('fosfomycine'));
  assert.equal(state.phase, 'diagnostics');
  assert.deepEqual(state.treatmentIds, []);
});

test('la prescription nécessite au moins une molécule', () => {
  let state = diagnosticsState();
  state = selectMicroorganism(state, cystitisCase, cystitisCase.microorganismId);
  state = confirmMicroorganism(state, cystitisCase);
  state = confirmTreatment(state, cystitisCase);
  assert.equal(state.phase, 'treatment');
  assert.match(state.message, /au moins une molécule/);
});

test('l’endocardite à MRSA guérit avec la vancomycine', () => {
  const state = advanceTime(treatmentState(endocarditisCase, ['vancomycine']), endocarditisCase);
  assert.equal(state.patientStatus, 'ameliore');
  assert.equal(state.day, endocarditisCase.evolution.delayDays);
});

test('l’oxacilline échoue sur l’endocardite à MRSA', () => {
  const state = advanceTime(treatmentState(endocarditisCase, ['oxacilline']), endocarditisCase);
  assert.equal(state.patientStatus, 'aggrave');
  assert.equal(state.history[0].hasResistant, true);
});

test('la tuberculose guérit avec l’association HRZE complète', () => {
  const state = advanceTime(treatmentState(tuberculosisCase, ['rifampicine', 'isoniazide', 'pyrazinamide', 'ethambutol']), tuberculosisCase);
  assert.equal(state.patientStatus, 'ameliore');
  assert.equal(state.history[0].treatmentIds.length, 4);
  assert.equal(state.history[0].regimenMatches, true);
});

test('une association incomplète de tuberculose ne guérit pas', () => {
  const state = advanceTime(treatmentState(tuberculosisCase, ['rifampicine', 'isoniazide']), tuberculosisCase);
  assert.equal(state.patientStatus, 'stable');
  assert.equal(state.history[0].regimenMatches, false);
});

test('la tuberculose avec le mauvais microorganisme aggrave malgré HRZE', () => {
  const state = advanceTime(treatmentState(tuberculosisCase, ['rifampicine', 'isoniazide', 'pyrazinamide', 'ethambutol'], 'pseudomonas-aeruginosa'), tuberculosisCase);
  assert.equal(state.patientStatus, 'aggrave');
  assert.equal(state.history[0].microorganismCorrect, false);
});

test('les variantes de cystite ont leurs propres microorganismes et prises en charge', () => {
  const maleCase = cystitisVariants.find((clinicalCase) => clinicalCase.patient.sex === 'male');
  const maleState = advanceTime(treatmentState(maleCase, ['fosfomycine']), maleCase);
  assert.equal(maleState.patientStatus, 'ameliore');
  assert.equal(maleState.day, 7);

  const pseudomonasCase = cystitisVariants.find((clinicalCase) => clinicalCase.microorganismId === 'pseudomonas-aeruginosa');
  const femaleState = advanceTime(treatmentState(pseudomonasCase, ['ciprofloxacine']), pseudomonasCase);
  assert.equal(femaleState.patientStatus, 'ameliore');
});

test('les examens de tuberculose donnent BAAR, culture, PCR et IDR indirect', () => {
  let state = diagnosticsState(tuberculosisCase);
  state = performDiagnostic(state, tuberculosisCase, getDiagnostic('ziehl-neelsen'));
  state = performDiagnostic(state, tuberculosisCase, getDiagnostic('culture'));
  state = performDiagnostic(state, tuberculosisCase, getDiagnostic('pcr'), 'crachat', 'sample', 'mycobacterium-tuberculosis');
  state = performDiagnostic(state, tuberculosisCase, getDiagnostic('idr-tuberculine'));
  assert.equal(state.results.find((result) => result.testId === 'ziehl-neelsen').helpful, true);
  assert.equal(state.results.find((result) => result.testId === 'culture').helpful, true);
  assert.equal(state.results.find((result) => result.testId === 'pcr').helpful, true);
  assert.equal(state.results.find((result) => result.testId === 'idr-tuberculine').helpful, false);
  assert.match(state.results.find((result) => result.testId === 'culture').result, /Middlebrook/);
});
