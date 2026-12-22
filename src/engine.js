export function createInitialState(testCase) {
  return {
    caseId: testCase.id,
    phase: 'presentation',
    results: [],
    diagnosisId: null,
    treatmentId: null,
    patientStatus: 'stable',
    day: 0,
    history: [],
    message: testCase.introduction
  };
}

export function beginDiagnostics(state) {
  return {
    ...state,
    phase: 'diagnostics',
    message: 'À vous de jouer : choisissez les examens utiles, puis validez votre diagnostic.'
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
    return { ...state, message: `Cet examen nécessite d’abord : ${prerequisites.join(' ou ')}.` };
  }
  const outcome = testCase.diagnostics[diagnostic.id];
  if (!outcome) {
    return { ...state, message: `Le résultat de ${diagnostic.name} n’est pas défini pour ce cas.` };
  }
  const result = {
    testId: diagnostic.id,
    name: diagnostic.name,
    result: outcome.result,
    helpful: outcome.helpful,
    reveals: outcome.reveals || []
  };
  return {
    ...state,
    results: [...state.results, result],
    message: `${diagnostic.name} : ${outcome.result}`
  };
}

export function setDiagnosis(state, testCase, diagnosisId) {
  const choice = testCase.diagnosis.choices.find((item) => item.id === diagnosisId);
  if (!choice || state.phase !== 'diagnostics') {
    return state;
  }
  return {
    ...state,
    diagnosisId,
    message: `Diagnostic sélectionné : ${choice.label}. Vous pouvez le valider ou continuer les examens.`
  };
}

export function confirmDiagnosis(state, testCase) {
  if (state.phase !== 'diagnostics' || !state.diagnosisId) {
    return { ...state, message: 'Sélectionnez d’abord un diagnostic.' };
  }
  const choice = testCase.diagnosis.choices.find((item) => item.id === state.diagnosisId);
  return {
    ...state,
    phase: 'treatment',
    message: `Diagnostic validé : ${choice.label}. Ouvrez l’armoire à pharmacie et choisissez la molécule en DCI.`
  };
}

export function selectTreatment(state, testCase, medication) {
  if (state.phase !== 'treatment') {
    return { ...state, message: 'Validez d’abord le diagnostic avant de choisir un traitement.' };
  }
  return {
    ...state,
    treatmentId: medication.id,
    phase: 'evolution',
    message: `${medication.dci} a été prescrit. Avancez de ${testCase.evolution.delayDays} jours pour observer l’évolution.`
  };
}

export function evaluateOutcome(state, testCase) {
  const diagnosisCorrect = state.diagnosisId === testCase.diagnosis.correctId;
  const susceptibility = testCase.susceptibility[state.treatmentId] || 'unknown';
  if (!diagnosisCorrect) {
    return {
      status: 'aggrave',
      susceptibility,
      diagnosisCorrect,
      text: testCase.evolution.aggravated
    };
  }
  if (susceptibility === 'sensitive') {
    return {
      status: 'ameliore',
      susceptibility,
      diagnosisCorrect,
      text: testCase.evolution.improved
    };
  }
  if (susceptibility === 'resistant') {
    return {
      status: 'aggrave',
      susceptibility,
      diagnosisCorrect,
      text: testCase.evolution.aggravated
    };
  }
  return {
    status: 'stable',
    susceptibility,
    diagnosisCorrect,
    text: testCase.evolution.stable
  };
}

export function advanceTime(state, testCase) {
  if (state.phase !== 'evolution') {
    return state;
  }
  const outcome = evaluateOutcome(state, testCase);
  const day = state.day + testCase.evolution.delayDays;
  return {
    ...state,
    phase: 'outcome',
    day,
    patientStatus: outcome.status,
    history: [...state.history, { day, treatmentId: state.treatmentId, ...outcome }],
    message: outcome.text
  };
}

export function returnToLaboratory(state) {
  if (state.phase !== 'outcome' || state.patientStatus === 'ameliore') {
    return state;
  }
  return {
    ...state,
    phase: 'diagnostics',
    diagnosisId: null,
    treatmentId: null,
    message: 'Retour au laboratoire. Réalisez les examens manquants, puis reprenez le diagnostic et le traitement.'
  };
}
