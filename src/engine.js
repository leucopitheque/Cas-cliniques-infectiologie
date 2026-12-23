import { getDiagnostic } from '../data/diagnostics.js';
import { getMedication } from '../data/medications.js';
import { getMicroorganism } from '../data/microorganisms.js';
import { getSample } from '../data/samples.js';
import {
  getConditionLabel,
  getPatientMedicationLabel,
  medicationSafety,
  monitoringOptions
} from '../data/patientSafety.js';

const maxUndoSteps = 50;

export function formatDuration(hours) {
  if (hours < 24) return `${hours} h`;
  const days = hours / 24;
  return Number.isInteger(days) ? `${days} j` : `${days.toFixed(1)} j`;
}

export function getDiagnosticCost(testCase, diagnostic, sampleId = null) {
  const entry = testCase.diagnostics[diagnostic.id];
  const sampleEntry = sampleId ? entry?.samples?.[sampleId] : null;
  return sampleEntry?.cost ?? entry?.cost ?? diagnostic.cost ?? 0;
}

export function getDiagnosticDuration(testCase, diagnostic, sampleId = null) {
  const entry = testCase.diagnostics[diagnostic.id];
  const sampleEntry = sampleId ? entry?.samples?.[sampleId] : null;
  return sampleEntry?.durationHours ?? entry?.durationHours ?? diagnostic.durationHours ?? 0;
}

function snapshot(state) {
  const snapshot = { ...state };
  delete snapshot.undoStack;
  return snapshot;
}

function remember(state, nextState) {
  if (nextState === state) return state;
  return {
    ...nextState,
    undoStack: [...(state.undoStack || []), snapshot(state)].slice(-maxUndoSteps)
  };
}

export function undoLastAction(state) {
  const undoStack = state.undoStack || [];
  if (undoStack.length === 0) return state;
  const previous = undoStack[undoStack.length - 1];
  return {
    ...previous,
    undoStack: undoStack.slice(0, -1),
    message: 'Action annulée.'
  };
}

export function createInitialState(testCase) {
  return {
    caseId: testCase.id,
    phase: 'presentation',
    results: [],
    selectedSampleId: null,
    pcrTargetId: null,
    selectedMicroorganismId: null,
    treatmentIds: [],
    monitoringIds: [],
    patientStatus: 'stable',
    patientHours: 0,
    day: 0,
    spent: 0,
    timeSpent: 0,
    errors: [],
    score: null,
    dismissedResultIndexes: [],
    history: [],
    undoStack: [],
    message: testCase.introduction
  };
}

export function beginDiagnostics(state) {
  return remember(state, {
    ...state,
    phase: 'diagnostics',
    message: 'Choisissez un prélèvement, puis une catégorie d’examen.'
  });
}

export function selectSample(state, sampleId) {
  const sample = getSample(sampleId);
  if (!sample) return state;
  return remember(state, {
    ...state,
    selectedSampleId: sampleId,
    message: `Prélèvement : ${sample.label}. Choisissez une catégorie d’examen.`
  });
}

export function selectPcrTarget(state, microorganismId) {
  if (!microorganismId) {
    return remember(state, {
      ...state,
      pcrTargetId: null,
      message: 'Choisissez un microorganisme à rechercher par la PCR.'
    });
  }
  const microorganism = getMicroorganism(microorganismId);
  if (!microorganism || state.phase !== 'diagnostics') return state;
  return remember(state, {
    ...state,
    pcrTargetId: microorganismId,
    message: `Cible de PCR : ${microorganism.name}.`
  });
}

export function hasResult(state, testId, sampleId = null, target = null, pcrTargetId = null) {
  return state.results.some((result) => (
    result.testId === testId
    && (sampleId === null || result.sampleId === sampleId)
    && (target === null || result.target === target)
    && (pcrTargetId === null || result.pcrTargetId === pcrTargetId)
  ));
}

export function hasBacterialResult(state, testId = null, sampleId = null) {
  return state.results.some((result) => (
    (testId === null || result.testId === testId)
    && (sampleId === null || result.sampleId === sampleId)
    && (result.reveals || []).includes('bacterie')
  ));
}

function medicationId(medication) {
  return typeof medication === 'string' ? medication : medication?.id;
}

function interactionsFor(id) {
  return medicationSafety[id]?.interactions || getMedication(id)?.interactions || [];
}

function areInteracting(firstId, secondId) {
  if (!firstId || !secondId || firstId === secondId) return false;
  return interactionsFor(firstId).includes(secondId) || interactionsFor(secondId).includes(firstId);
}

export function getPatientConditions(testCase) {
  const patient = testCase.patient || {};
  const conditions = [...new Set([...(patient.conditions || []), ...(patient.contraindications || [])])];
  const dfg = Number.parseFloat(patient.biology?.dfg);
  if (Number.isFinite(dfg) && dfg < 60 && !conditions.includes('renale-insufficiency')) {
    conditions.push('renale-insufficiency');
  }
  const transaminases = String(patient.biology?.transaminases || '').toLowerCase();
  if (transaminases.includes('élev') && !conditions.includes('liver-disease')) {
    conditions.push('liver-disease');
  }
  return conditions;
}

function patientCurrentMedications(testCase) {
  const patient = testCase.patient || {};
  return [...new Set([...(patient.currentMedications || []), ...(patient.treatments || [])])]
    .map(medicationId)
    .filter(Boolean);
}

export function getTreatmentSafetyIssues(testCase, treatmentIds) {
  const issues = [];
  const keys = new Set();
  const ids = [...new Set(treatmentIds)];
  const conditions = getPatientConditions(testCase);
  const currentMedications = patientCurrentMedications(testCase);
  const addIssue = (issue) => {
    const key = `${issue.type}:${[...issue.medicationIds].sort().join('|')}:${issue.message}`;
    if (keys.has(key)) return;
    keys.add(key);
    issues.push(issue);
  };

  for (const id of ids) {
    const medication = getMedication(id);
    if (!medication) continue;
    const safety = medicationSafety[id] || {};
    const contraindications = safety.contraindications || medication.contraindications || [];
    for (const condition of contraindications) {
      if (!conditions.includes(condition)) continue;
      addIssue({
        type: 'contraindication',
        medicationIds: [id],
        message: `${medication.dci} est contre-indiqué : ${getConditionLabel(condition)}.`
      });
    }
    for (const currentId of currentMedications) {
      if (!areInteracting(id, currentId)) continue;
      addIssue({
        type: 'interaction',
        medicationIds: [id, currentId],
        message: `Interaction entre ${medication.dci} et ${getPatientMedicationLabel(currentId)}.`
      });
    }
  }

  for (let firstIndex = 0; firstIndex < ids.length; firstIndex += 1) {
    for (let secondIndex = firstIndex + 1; secondIndex < ids.length; secondIndex += 1) {
      const firstId = ids[firstIndex];
      const secondId = ids[secondIndex];
      if (!areInteracting(firstId, secondId)) continue;
      addIssue({
        type: 'interaction',
        medicationIds: [firstId, secondId],
        message: `Interaction entre ${getPatientMedicationLabel(firstId)} et ${getPatientMedicationLabel(secondId)}.`
      });
    }
  }
  return issues;
}

export function getMedicationSafetyIssues(testCase, medication, selectedTreatmentIds = []) {
  if (!medication) return [];
  const treatmentIds = [...new Set([...selectedTreatmentIds, medication.id])];
  return getTreatmentSafetyIssues(testCase, treatmentIds)
    .filter((issue) => issue.medicationIds.includes(medication.id));
}

export function getRequiredMonitoring(testCase, treatmentIds) {
  const required = new Set(testCase.monitoring || []);
  for (const id of treatmentIds) {
    const monitoring = medicationSafety[id]?.monitoring || getMedication(id)?.monitoring || [];
    for (const monitoringId of monitoring) required.add(monitoringId);
  }
  return monitoringOptions.filter((option) => required.has(option.id)).map((option) => option.id);
}

export function getOptionalMonitoring(testCase, treatmentIds) {
  const optional = new Set(testCase.optionalMonitoring || []);
  for (const id of treatmentIds) {
    const monitoring = medicationSafety[id]?.optionalMonitoring || getMedication(id)?.optionalMonitoring || [];
    for (const monitoringId of monitoring) optional.add(monitoringId);
  }
  return monitoringOptions.filter((option) => optional.has(option.id)).map((option) => option.id);
}

export function getMonitoringLabel(id) {
  return monitoringOptions.find((option) => option.id === id)?.label || id;
}

function advancePatientClock(state, durationHours) {
  const patientHours = (state.patientHours || 0) + durationHours;
  return { ...state, patientHours, day: Math.floor(patientHours / 24) };
}

export function performDiagnostic(state, testCase, diagnostic, sampleId = null, target = 'sample', pcrTargetId = null) {
  if (state.phase !== 'diagnostics') {
    return { ...state, message: 'Les examens sont disponibles pendant la phase de diagnostic.' };
  }
  const entry = testCase.diagnostics[diagnostic.id];
  if (!entry) {
    return { ...state, message: `Le résultat de ${diagnostic.name} n’est pas défini pour ce cas.` };
  }
  const sampleEntries = entry.samples || {};
  const defaultSampleId = Object.keys(sampleEntries).find((id) => sampleEntries[id]?.helpful)
    || Object.keys(sampleEntries)[0]
    || diagnostic.sampleIds[0]
    || null;
  const resolvedSampleId = diagnostic.sampleIds.length === 0
    ? null
    : sampleId || state.selectedSampleId || defaultSampleId;
  if (diagnostic.sampleIds.length > 0 && !diagnostic.sampleIds.includes(resolvedSampleId)) {
    return { ...state, message: `${diagnostic.name} ne peut pas être réalisé sur ce prélèvement.` };
  }
  const resolvedPcrTargetId = diagnostic.id === 'pcr' ? pcrTargetId || state.pcrTargetId || null : null;
  const pcrTarget = resolvedPcrTargetId ? getMicroorganism(resolvedPcrTargetId) : null;
  if (diagnostic.id === 'pcr' && !pcrTarget) {
    return { ...state, message: 'Sélectionnez un microorganisme à rechercher par la PCR.' };
  }
  if (hasResult(state, diagnostic.id, resolvedSampleId, target, resolvedPcrTargetId)) {
    return { ...state, message: `${diagnostic.name} a déjà été réalisé sur ce prélèvement.` };
  }
  if (target === 'culture' && !hasBacterialResult(state, null, resolvedSampleId)) {
    return { ...state, message: 'La coloration sur culture nécessite une culture positive sur ce prélèvement.' };
  }
  const prerequisites = diagnostic.requiresAny || [];
  const prerequisiteMet = prerequisites.length === 0 || prerequisites.some((requiredTest) => hasBacterialResult(state, requiredTest, resolvedSampleId));
  if (!prerequisiteMet) {
    const labels = prerequisites.map((testId) => getDiagnostic(testId)?.name || testId);
    return { ...state, message: `Cet examen nécessite d’abord : ${labels.join(' ou ')}.` };
  }
  let outcome = entry.samples?.[resolvedSampleId];
  if (entry.samples && !outcome) {
    outcome = { result: `${diagnostic.name} non contributif sur ce prélèvement.`, helpful: false };
  }
  if (!outcome) outcome = entry;
  if (diagnostic.id === 'pcr') {
    outcome = testCase.pcrResults?.[resolvedSampleId]?.[resolvedPcrTargetId] || {
      result: `NAAT négative pour ${pcrTarget.name}.`,
      helpful: false
    };
  }
  if (target === 'culture' && outcome.cultureResult) {
    outcome = { ...outcome, result: outcome.cultureResult };
  }
  const cost = getDiagnosticCost(testCase, diagnostic, resolvedSampleId);
  const durationHours = getDiagnosticDuration(testCase, diagnostic, resolvedSampleId);
  const result = {
    testId: diagnostic.id,
    name: diagnostic.name,
    result: outcome.result,
    helpful: outcome.helpful,
    reveals: outcome.reveals || [],
    cost,
    durationHours,
    sampleId: resolvedSampleId,
    sampleLabel: getSample(resolvedSampleId)?.label || 'Sans prélèvement',
    target,
    pcrTargetId: resolvedPcrTargetId,
    pcrTargetLabel: pcrTarget?.name || null,
    antibiogram: outcome.antibiogram || testCase.antibiogram || []
  };
  const timedState = advancePatientClock(state, durationHours);
  const errors = outcome.helpful
    ? timedState.errors
    : [...timedState.errors, { type: 'exam', label: `Examen peu contributif : ${diagnostic.name}` }];
  return remember(state, {
    ...timedState,
    results: [...state.results, result],
    spent: state.spent + cost,
    timeSpent: state.timeSpent + durationHours,
    errors,
    message: `${diagnostic.name} (${result.sampleLabel}${pcrTarget ? `, cible ${pcrTarget.name}` : ''}) : ${outcome.result}`
  });
}

export function dismissResult(state, index) {
  if (!Number.isInteger(index) || index < 0 || index >= state.results.length) {
    return state;
  }
  const dismissedResultIndexes = state.dismissedResultIndexes.includes(index)
    ? state.dismissedResultIndexes
    : [...state.dismissedResultIndexes, index];
  return remember(state, {
    ...state,
    dismissedResultIndexes,
    message: 'Résultat masqué de l’écran. Le coût et le délai restent comptabilisés.'
  });
}

export function selectMicroorganism(state, testCase, microorganismId) {
  const microorganism = getMicroorganism(microorganismId);
  if (!microorganism || state.phase !== 'diagnostics') {
    return state;
  }
  return remember(state, {
    ...state,
    selectedMicroorganismId: microorganismId,
    message: `Microorganisme sélectionné : ${microorganism.name}. Validez quand vous êtes prêt.`
  });
}

export function confirmMicroorganism(state, testCase) {
  if (state.phase !== 'diagnostics' || !state.selectedMicroorganismId) {
    return { ...state, message: 'Sélectionnez d’abord un microorganisme.' };
  }
  const microorganism = getMicroorganism(state.selectedMicroorganismId);
  return remember(state, {
    ...state,
    phase: 'treatment',
    monitoringIds: [],
    message: `Microorganisme validé : ${microorganism.name}. Sélectionnez une ou plusieurs molécules dans l’armoire à pharmacie.`
  });
}

export function toggleTreatment(state, testCase, medication) {
  if (state.phase !== 'treatment' || !medication) {
    return { ...state, message: 'Validez d’abord le microorganisme avant de choisir un traitement.' };
  }
  const selected = state.treatmentIds.includes(medication.id);
  const treatmentIds = selected
    ? state.treatmentIds.filter((id) => id !== medication.id)
    : [...state.treatmentIds, medication.id];
  if (!selected) {
    const safetyIssues = getTreatmentSafetyIssues(testCase, treatmentIds);
    if (safetyIssues.length > 0) {
      return { ...state, message: `Choix impossible : ${safetyIssues.map((issue) => issue.message).join(' ')}` };
    }
  }
  return remember(state, {
    ...state,
    treatmentIds,
    message: selected
      ? `${medication.dci} retiré de la prescription.`
      : `${medication.dci} ajouté à la prescription. Vous pouvez sélectionner plusieurs molécules.`
  });
}

export function toggleMonitoring(state, testCase, monitoringId) {
  if (state.phase !== 'treatment' || !monitoringOptions.some((option) => option.id === monitoringId)) {
    return { ...state, message: 'Le suivi biologique est disponible pendant la prescription.' };
  }
  const selected = state.monitoringIds.includes(monitoringId);
  const monitoringIds = selected
    ? state.monitoringIds.filter((id) => id !== monitoringId)
    : [...state.monitoringIds, monitoringId];
  return remember(state, {
    ...state,
    monitoringIds,
    message: selected
      ? `${getMonitoringLabel(monitoringId)} retiré du suivi biologique.`
      : `${getMonitoringLabel(monitoringId)} ajouté au suivi biologique.`
  });
}

export function confirmTreatment(state, testCase) {
  if (state.phase !== 'treatment' || state.treatmentIds.length === 0) {
    return { ...state, message: 'Sélectionnez au moins une molécule avant de valider la prescription.' };
  }
  const safetyIssues = getTreatmentSafetyIssues(testCase, state.treatmentIds);
  if (safetyIssues.length > 0) {
    return { ...state, message: `Prescription impossible : ${safetyIssues.map((issue) => issue.message).join(' ')}` };
  }
  const requiredMonitoring = getRequiredMonitoring(testCase, state.treatmentIds);
  const optionalMonitoring = getOptionalMonitoring(testCase, state.treatmentIds);
  const allowedMonitoring = new Set([...requiredMonitoring, ...optionalMonitoring]);
  const selectedMonitoring = new Set(state.monitoringIds);
  const monitoringMatches = requiredMonitoring.every((id) => selectedMonitoring.has(id))
    && [...selectedMonitoring].every((id) => allowedMonitoring.has(id));
  if (!monitoringMatches) {
    return {
      ...state,
      message: 'Suivi biologique incomplet ou non adapté. Vérifiez les contrôles nécessaires pour ce traitement.'
    };
  }
  const names = state.treatmentIds.map((id) => getMedication(id)?.dci || id).join(' + ');
  const monitoring = state.monitoringIds.map(getMonitoringLabel).join(', ') || 'aucun';
  return remember(state, {
    ...state,
    phase: 'evolution',
    message: `Prescription validée : ${names}. Suivi biologique : ${monitoring}. Avancez de ${testCase.evolution.delayDays} jours pour observer l’évolution.`
  });
}

export function evaluateOutcome(state, testCase) {
  const microorganismCorrect = state.selectedMicroorganismId === testCase.microorganismId;
  const selected = new Set(state.treatmentIds);
  const regimenMatches = (testCase.effectiveRegimens || []).some((regimen) => (
    regimen.length === selected.size && regimen.every((id) => selected.has(id))
  ));
  const coinfectionCoverage = new Set(testCase.coinfectionCoverage || []);
  const hasResistant = state.treatmentIds.some((id) => (
    testCase.susceptibility[id] === 'resistant' && !coinfectionCoverage.has(id)
  ));
  const lacksTargetTreatment = (testCase.targetMedicationIds || []).length > 0
    && !state.treatmentIds.some((id) => testCase.targetMedicationIds.includes(id)
      && testCase.susceptibility[id] !== 'resistant');
  const safetyIssues = getTreatmentSafetyIssues(testCase, state.treatmentIds);
  const hasSafetyIssue = safetyIssues.length > 0;
  const common = { microorganismCorrect, regimenMatches, hasResistant, lacksTargetTreatment, hasSafetyIssue, safetyIssues };
  if (!microorganismCorrect || hasResistant || lacksTargetTreatment || hasSafetyIssue) {
    return {
      ...common,
      status: 'aggrave',
      text: testCase.evolution.aggravated
    };
  }
  if (regimenMatches) {
    return { ...common, status: 'ameliore', text: testCase.evolution.improved };
  }
  return { ...common, status: 'stable', text: testCase.evolution.stable };
}

export function computeScore(state) {
  const errorPenalty = state.errors.length * 20;
  const costPenalty = Math.min(20, Math.floor(state.spent / 50));
  const timePenalty = Math.min(20, Math.floor(state.timeSpent / 24));
  const score = Math.max(0, 100 - errorPenalty - costPenalty - timePenalty);
  return {
    score,
    errorPenalty,
    costPenalty,
    timePenalty,
    details: [
      `${state.errors.length} erreur(s) : -${errorPenalty} points`,
      `${state.spent} € de examens : -${costPenalty} points`,
      `${formatDuration(state.timeSpent)} de diagnostic : -${timePenalty} points`,
      `Temps patient : jour ${state.day}`
    ],
    explanation: state.errors.length === 0
      ? 'Aucune erreur de diagnostic ou de prescription.'
      : `Erreurs : ${state.errors.map((error) => error.label).join(' ; ')}.`
  };
}

export function advanceTime(state, testCase) {
  if (state.phase !== 'evolution') {
    return state;
  }
  const outcome = evaluateOutcome(state, testCase);
  const errors = [...state.errors];
  if (!outcome.microorganismCorrect) {
    errors.push({
      type: 'microorganism',
      label: `Microorganisme erroné : ${getMicroorganism(state.selectedMicroorganismId)?.name || 'inconnu'}`
    });
  }
  if (!outcome.regimenMatches || outcome.hasResistant) {
    errors.push({ type: 'treatment', label: 'Prescription inadaptée' });
  }
  if (outcome.hasSafetyIssue) {
    errors.push({ type: 'safety', label: 'Prescription contre-indiquée ou interaction médicamenteuse' });
  }
  const patientHours = (state.patientHours || 0) + testCase.evolution.delayDays * 24;
  const day = Math.floor(patientHours / 24);
  const nextState = {
    ...state,
    phase: 'outcome',
    patientHours,
    day,
    patientStatus: outcome.status,
    errors,
    history: [...state.history, {
      day,
      patientHours,
      treatmentIds: [...state.treatmentIds],
      monitoringIds: [...state.monitoringIds],
      ...outcome
    }],
    message: outcome.text
  };
  return remember(state, { ...nextState, score: computeScore(nextState) });
}

export function returnToLaboratory(state) {
  if (state.phase !== 'outcome' || state.patientStatus === 'ameliore') {
    return state;
  }
  return remember(state, {
    ...state,
    phase: 'diagnostics',
    selectedSampleId: null,
    pcrTargetId: null,
    selectedMicroorganismId: null,
    treatmentIds: [],
    monitoringIds: [],
    score: null,
    message: 'Retour au laboratoire. Choisissez un nouveau prélèvement et reprenez la démarche diagnostique.'
  });
}
