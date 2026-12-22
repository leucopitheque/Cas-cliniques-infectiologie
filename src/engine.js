import { getDiagnostic } from '../data/diagnostics.js';
import { getMedication } from '../data/medications.js';
import { getMicroorganism } from '../data/microorganisms.js';

export function formatDuration(hours) {
  if (hours < 24) return `${hours} h`;
  const days = hours / 24;
  return Number.isInteger(days) ? `${days} j` : `${days.toFixed(1)} j`;
}

export function getDiagnosticCost(testCase, diagnostic) {
  return testCase.diagnostics[diagnostic.id]?.cost ?? diagnostic.cost ?? 0;
}

export function getDiagnosticDuration(testCase, diagnostic) {
  return testCase.diagnostics[diagnostic.id]?.durationHours ?? diagnostic.durationHours ?? 0;
}

export function createInitialState(testCase) {
  return {
    caseId: testCase.id,
    phase: 'presentation',
    results: [],
    selectedMicroorganismId: null,
    treatmentIds: [],
    patientStatus: 'stable',
    day: 0,
    spent: 0,
    timeSpent: 0,
    errors: [],
    score: null,
    history: [],
    message: testCase.introduction
  };
}

export function beginDiagnostics(state) {
  return {
    ...state,
    phase: 'diagnostics',
    message: 'À vous de jouer : choisissez les examens utiles, puis identifiez le microorganisme.'
  };
}

export function hasResult(state, testId) {
  return state.results.some((result) => result.testId === testId);
}

export function hasBacterialResult(state, testId) {
  return state.results.some((result) => result.testId === testId && (result.reveals || []).includes('bacterie'));
}

export function performDiagnostic(state, testCase, diagnostic) {
  if (state.phase !== 'diagnostics') {
    return { ...state, message: 'Les examens sont disponibles pendant la phase de diagnostic.' };
  }
  if (hasResult(state, diagnostic.id)) {
    return { ...state, message: `${diagnostic.name} a déjà été réalisé.` };
  }
  const prerequisites = diagnostic.requiresAny || [];
  const prerequisiteMet = prerequisites.length === 0 || prerequisites.some((requiredTest) => hasBacterialResult(state, requiredTest));
  if (!prerequisiteMet) {
    const labels = prerequisites.map((testId) => getDiagnostic(testId)?.name || testId);
    return { ...state, message: `Cet examen nécessite d’abord : ${labels.join(' ou ')}.` };
  }
  const outcome = testCase.diagnostics[diagnostic.id];
  if (!outcome) {
    return { ...state, message: `Le résultat de ${diagnostic.name} n’est pas défini pour ce cas.` };
  }
  const cost = getDiagnosticCost(testCase, diagnostic);
  const durationHours = getDiagnosticDuration(testCase, diagnostic);
  const result = {
    testId: diagnostic.id,
    name: diagnostic.name,
    result: outcome.result,
    helpful: outcome.helpful,
    reveals: outcome.reveals || [],
    cost,
    durationHours
  };
  const errors = outcome.helpful
    ? state.errors
    : [...state.errors, { type: 'exam', label: `Examen peu contributif : ${diagnostic.name}` }];
  return {
    ...state,
    results: [...state.results, result],
    spent: state.spent + cost,
    timeSpent: state.timeSpent + durationHours,
    errors,
    message: `${diagnostic.name} : ${outcome.result}`
  };
}

export function selectMicroorganism(state, testCase, microorganismId) {
  const microorganism = getMicroorganism(microorganismId);
  if (!microorganism || state.phase !== 'diagnostics') {
    return state;
  }
  return {
    ...state,
    selectedMicroorganismId: microorganismId,
    message: `Microorganisme sélectionné : ${microorganism.name}. Pathologie : ${testCase.pathology.label}.`
  };
}

export function confirmMicroorganism(state, testCase) {
  if (state.phase !== 'diagnostics' || !state.selectedMicroorganismId) {
    return { ...state, message: 'Sélectionnez d’abord un microorganisme.' };
  }
  const microorganism = getMicroorganism(state.selectedMicroorganismId);
  return {
    ...state,
    phase: 'treatment',
    message: `Diagnostic validé : ${testCase.pathology.label} à ${microorganism.name}. Sélectionnez une ou plusieurs molécules dans l’armoire à pharmacie.`
  };
}

export function toggleTreatment(state, testCase, medication) {
  if (state.phase !== 'treatment' || !medication) {
    return { ...state, message: 'Validez d’abord le microorganisme avant de choisir un traitement.' };
  }
  const selected = state.treatmentIds.includes(medication.id);
  const treatmentIds = selected
    ? state.treatmentIds.filter((id) => id !== medication.id)
    : [...state.treatmentIds, medication.id];
  return {
    ...state,
    treatmentIds,
    message: selected
      ? `${medication.dci} retiré de la prescription.`
      : `${medication.dci} ajouté à la prescription. Vous pouvez sélectionner plusieurs molécules.`
  };
}

export function confirmTreatment(state, testCase) {
  if (state.phase !== 'treatment' || state.treatmentIds.length === 0) {
    return { ...state, message: 'Sélectionnez au moins une molécule avant de valider la prescription.' };
  }
  const names = state.treatmentIds.map((id) => getMedication(id)?.dci || id).join(' + ');
  return {
    ...state,
    phase: 'evolution',
    message: `Prescription validée : ${names}. Avancez de ${testCase.evolution.delayDays} jours pour observer l’évolution.`
  };
}

export function evaluateOutcome(state, testCase) {
  const microorganismCorrect = state.selectedMicroorganismId === testCase.microorganismId;
  const selected = new Set(state.treatmentIds);
  const regimenMatches = (testCase.effectiveRegimens || []).some((regimen) => (
    regimen.length === selected.size && regimen.every((id) => selected.has(id))
  ));
  const hasResistant = state.treatmentIds.some((id) => testCase.susceptibility[id] === 'resistant');
  if (!microorganismCorrect || hasResistant) {
    return {
      status: 'aggrave',
      microorganismCorrect,
      regimenMatches,
      hasResistant,
      text: testCase.evolution.aggravated
    };
  }
  if (regimenMatches) {
    return {
      status: 'ameliore',
      microorganismCorrect,
      regimenMatches,
      hasResistant,
      text: testCase.evolution.improved
    };
  }
  return {
    status: 'stable',
    microorganismCorrect,
    regimenMatches,
    hasResistant,
    text: testCase.evolution.stable
  };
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
      `${formatDuration(state.timeSpent)} de examens : -${timePenalty} points`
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
  const day = state.day + testCase.evolution.delayDays;
  const nextState = {
    ...state,
    phase: 'outcome',
    day,
    patientStatus: outcome.status,
    errors,
    history: [...state.history, { day, treatmentIds: [...state.treatmentIds], ...outcome }],
    message: outcome.text
  };
  return { ...nextState, score: computeScore(nextState) };
}

export function returnToLaboratory(state) {
  if (state.phase !== 'outcome' || state.patientStatus === 'ameliore') {
    return state;
  }
  return {
    ...state,
    phase: 'diagnostics',
    selectedMicroorganismId: null,
    treatmentIds: [],
    score: null,
    message: 'Retour au laboratoire. Réalisez les examens manquants, puis identifiez de nouveau le microorganisme et la prescription.'
  };
}
