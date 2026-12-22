import { cases, getCase } from '../cases/index.js';
import { diagnostics, getDiagnostic } from '../data/diagnostics.js';
import { getMedication, getMedicationClasses, medications } from '../data/medications.js';
import { getMicroorganism, microorganismGroups, microorganisms } from '../data/microorganisms.js';
import {
  advanceTime,
  beginDiagnostics,
  confirmMicroorganism,
  confirmTreatment,
  createInitialState,
  formatDuration,
  getDiagnosticCost,
  getDiagnosticDuration,
  hasBacterialResult,
  hasResult,
  performDiagnostic,
  returnToLaboratory,
  selectMicroorganism,
  toggleTreatment
} from './engine.js';
import { cabinetArt, medicineBoxArt, microscopeArt, patientArt, pcrArt } from './art.js';

const root = document.querySelector('#app');
let currentCase = cases[0];
let state = createInitialState(currentCase);
let medicationQuery = '';
let medicationClass = 'Tous';

const phaseSteps = ['Présentation', 'Diagnostic', 'Traitement', 'Évolution'];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[character]);
}

function currentPhaseIndex() {
  if (state.phase === 'presentation') return 0;
  if (state.phase === 'diagnostics') return 1;
  if (state.phase === 'treatment') return 2;
  return 3;
}

function selectedMicroorganism() {
  return getMicroorganism(state.selectedMicroorganismId);
}

function selectedMedications() {
  return state.treatmentIds.map((id) => getMedication(id)).filter(Boolean);
}

function statusLabel(status) {
  if (status === 'ameliore') return 'Amélioration';
  if (status === 'aggrave') return 'Aggravation';
  return 'Stable';
}

function patientPanel() {
  return `
    <section class="panel patient-panel">
      <div class="panel-heading">
        <span class="pixel-dot"></span>
        <h2>Dossier patient</h2>
      </div>
      <div class="patient-art">${patientArt(state.patientStatus, currentCase.patient.sex, currentCase.patient.skin)}</div>
      <h3>${escapeHtml(currentCase.patient.name)}, ${currentCase.patient.age} ans</h3>
      <p class="muted">Cas n°${currentCase.number} · ${escapeHtml(currentCase.level)}</p>
      <ul class="symptoms">
        ${currentCase.patient.symptoms.map((symptom) => `<li>${escapeHtml(symptom)}</li>`).join('')}
      </ul>
      <div class="status-row">
        <span class="badge ${state.patientStatus}">${statusLabel(state.patientStatus)}</span>
        <span>Jour ${state.day}</span>
      </div>
      <div class="resources">
        <span>Examens : ${state.spent} €</span>
        <span>Temps : ${formatDuration(state.timeSpent)}</span>
      </div>
    </section>`;
}

function dialogue() {
  return `
    <div class="dialogue" aria-live="polite">
      <span class="dialogue-name">CONSOLE LABO</span>
      <p>${escapeHtml(state.message)}</p>
    </div>`;
}

function stations() {
  return `
    <div class="stations" aria-label="Postes du laboratoire">
      <div class="station">${microscopeArt()}<span>Microscope</span></div>
      <div class="station">${pcrArt()}<span>Kit PCR</span></div>
      <div class="station">${medicineBoxArt()}<span>Boîte à médicaments</span></div>
    </div>`;
}

function diagnosticsList() {
  return diagnostics.map((diagnostic) => {
    const done = hasResult(state, diagnostic.id);
    const prerequisites = diagnostic.requiresAny || [];
    const prerequisiteMet = prerequisites.length === 0 || prerequisites.some((requiredTest) => hasBacterialResult(state, requiredTest));
    const prerequisiteLabels = prerequisites.map((testId) => getDiagnostic(testId)?.name || testId);
    const cost = getDiagnosticCost(currentCase, diagnostic);
    const durationHours = getDiagnosticDuration(currentCase, diagnostic);
    const disabled = state.phase !== 'diagnostics' || done || !prerequisiteMet;
    const actionLabel = done
      ? 'Terminé'
      : !prerequisiteMet
        ? `Prérequis : ${prerequisiteLabels.join(' ou ')}`
        : 'Réaliser';
    return `
      <button class="choice diagnostic-choice ${done ? 'done' : ''}" data-action="run-test" data-id="${diagnostic.id}" ${disabled ? 'disabled' : ''}>
        <span>
          <strong>${escapeHtml(diagnostic.name)}</strong>
          <small>${escapeHtml(diagnostic.family)} · ${cost} € · ${formatDuration(durationHours)}</small>
        </span>
        <em>${escapeHtml(actionLabel)}</em>
      </button>`;
  }).join('');
}

function resultsList() {
  if (state.results.length === 0) {
    return '<p class="empty">Aucun résultat. Choisissez un examen dans la fenêtre de gauche.</p>';
  }
  return state.results.map((result) => `
    <article class="result ${result.helpful ? 'helpful' : 'not-helpful'}">
      <div class="result-title">
        <strong>${escapeHtml(result.name)}</strong>
        <span class="badge ${result.helpful ? 'sensitive' : ''}">${result.helpful ? 'Contributif' : 'Peu contributif'}</span>
      </div>
      <p>${escapeHtml(result.result)}</p>
      <p class="muted">Coût : ${result.cost} € · Délai : ${formatDuration(result.durationHours)}</p>
    </article>`).join('');
}

function microorganismChoice(microorganism) {
  const selected = state.selectedMicroorganismId === microorganism.id;
  return `
    <button class="choice microorganism-choice ${selected ? 'selected' : ''}" data-action="select-microorganism" data-id="${microorganism.id}" aria-pressed="${selected}">
      <span class="radio-pixel"></span>
      <span>${escapeHtml(microorganism.name)}</span>
    </button>`;
}

function microorganismList() {
  return microorganismGroups.map((group) => {
    const groupMicroorganisms = microorganisms.filter((microorganism) => microorganism.category === group.category);
    let content = '';
    if (group.subgroups.length === 0) {
      content = groupMicroorganisms.length > 0
        ? groupMicroorganisms.map(microorganismChoice).join('')
        : '<p class="empty">À venir.</p>';
    } else {
      content = group.subgroups.map((subgroup) => {
        const items = groupMicroorganisms.filter((microorganism) => microorganism.gramGroup === subgroup.id);
        if (items.length === 0) return '';
        return `
          <div class="microorganism-subgroup">
            <h4>${escapeHtml(subgroup.label)}</h4>
            ${items.map(microorganismChoice).join('')}
          </div>`;
      }).join('');
    }
    return `
      <section class="microorganism-group">
        <h3>${escapeHtml(group.label)}</h3>
        ${content || '<p class="empty">À venir.</p>'}
      </section>`;
  }).join('');
}

function diagnosticsPhase() {
  return `
    <div class="diagnostic-grid">
      <section class="scroll-window">
        <h3>Fenêtre des examens</h3>
        <div class="scroll-list diagnostic-list">${diagnosticsList()}</div>
      </section>
      <section class="scroll-window">
        <h3>Carnet de résultats</h3>
        <div class="scroll-list results-list">${resultsList()}</div>
      </section>
    </div>
    <section class="scroll-window diagnosis-window">
      <h3>Diagnostic : ${escapeHtml(currentCase.pathology.label)} → microorganisme</h3>
      <div class="scroll-list microorganism-list">${microorganismList()}</div>
      <button class="primary" data-action="confirm-microorganism" ${state.selectedMicroorganismId ? '' : 'disabled'}>Valider le microorganisme</button>
    </section>`;
}

function phaseContent() {
  if (state.phase === 'presentation') {
    return `
      <section class="phase-card">
        <span class="badge badge-pink">Cas n°${currentCase.number}</span>
        <h2>${escapeHtml(currentCase.title)}</h2>
        <p>${escapeHtml(currentCase.patient.presentation)}</p>
        <p class="muted">Pathologie orientée : ${escapeHtml(currentCase.pathology.label)} · Durée estimée : ${escapeHtml(currentCase.duration)}</p>
        <button class="primary" data-action="begin">Entrer au laboratoire</button>
      </section>`;
  }
  if (state.phase === 'diagnostics') {
    return diagnosticsPhase();
  }
  if (state.phase === 'treatment') {
    const prescribed = selectedMedications();
    return `
      <section class="phase-card">
        <h2>Prescription</h2>
        <p>Pathologie : <strong>${escapeHtml(currentCase.pathology.label)}</strong></p>
        <p>Microorganisme : <strong>${escapeHtml(selectedMicroorganism()?.name || '')}</strong></p>
        <p>Sélectionnez une ou plusieurs molécules dans l’armoire à pharmacie, puis validez la prescription.</p>
        <p class="prescription">${prescribed.length > 0 ? prescribed.map((medication) => escapeHtml(medication.dci)).join(' + ') : 'Aucune molécule sélectionnée'}</p>
      </section>`;
  }
  if (state.phase === 'evolution') {
    const prescribed = selectedMedications();
    return `
      <section class="phase-card">
        <h2>Traitement prescrit</h2>
        <p class="prescription">${prescribed.map((medication) => escapeHtml(medication.dci)).join(' + ')}</p>
        <button class="primary" data-action="advance">Faire avancer de ${currentCase.evolution.delayDays} jours</button>
      </section>`;
  }
  const prescribed = selectedMedications();
  return `
    <section class="phase-card outcome ${state.patientStatus}">
      <h2>${statusLabel(state.patientStatus)}</h2>
      <p>${escapeHtml(state.message)}</p>
      <p class="muted">Traitement : ${prescribed.map((medication) => escapeHtml(medication.dci)).join(' + ')} · Jour ${state.day}</p>
      <div class="score-box">
        <strong>Score : ${state.score?.score ?? 0}/100</strong>
        <p>${escapeHtml(state.score?.explanation || '')}</p>
        <ul>
          ${(state.score?.details || []).map((detail) => `<li>${escapeHtml(detail)}</li>`).join('')}
        </ul>
        <p class="muted">Règle : -20 points par erreur, -1 point/50 € et -1 point/24 h, plafonnés à 20 points chacun.</p>
      </div>
      <details>
        <summary>Compte rendu pédagogique</summary>
        <p><strong>Durée(s) de référence :</strong> ${escapeHtml(currentCase.treatmentDuration)}</p>
        <p>${escapeHtml(currentCase.debrief)}</p>
      </details>
      <div class="button-row">
        ${state.patientStatus === 'ameliore' ? '' : '<button data-action="return-lab">Revenir au laboratoire</button>'}
        <button class="primary" data-action="restart">Recommencer</button>
      </div>
    </section>`;
}

function medicationList() {
  const normalizedQuery = medicationQuery.trim().toLocaleLowerCase('fr');
  const filtered = medications.filter((medication) => {
    const matchesClass = medicationClass === 'Tous' || medication.pharmacologicalClass === medicationClass;
    const matchesQuery = !normalizedQuery
      || `${medication.dci} ${medication.pharmacologicalClass} ${medication.chemicalClass}`.toLocaleLowerCase('fr').includes(normalizedQuery);
    return matchesClass && matchesQuery;
  });
  if (filtered.length === 0) {
    return '<p class="empty">Aucune molécule ne correspond au filtre.</p>';
  }
  const antibiogramDone = hasResult(state, 'antibiogramme');
  return filtered.map((medication) => {
    const susceptibility = antibiogramDone ? currentCase.susceptibility[medication.id] : null;
    const selected = state.treatmentIds.includes(medication.id);
    const disabled = state.phase !== 'treatment';
    return `
      <button class="choice medication-choice ${selected ? 'selected' : ''}" data-action="toggle-medication" data-id="${medication.id}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''}>
        <span>
          <strong>${escapeHtml(medication.dci)}</strong>
          <small>${escapeHtml(medication.pharmacologicalClass)} · ${escapeHtml(medication.chemicalClass)}</small>
        </span>
        <span class="badges">
          ${selected ? '<span class="badge sensitive">Sélectionné</span>' : ''}
          ${susceptibility ? `<span class="badge ${susceptibility}">${susceptibility === 'sensitive' ? 'Sensible' : 'Résistant'}</span>` : ''}
        </span>
      </button>`;
  }).join('');
}

function pharmacyPanel() {
  const classes = ['Tous', ...getMedicationClasses()];
  const canConfirm = state.phase === 'treatment' && state.treatmentIds.length > 0;
  return `
    <aside class="panel pharmacy-panel">
      <div class="pharmacy-heading">
        <div class="cabinet-art">${cabinetArt()}</div>
        <div>
          <h2>Armoire à pharmacie</h2>
          <p class="muted">Molécules en DCI</p>
        </div>
      </div>
      <label class="field">
        <span>Rechercher</span>
        <input id="medication-search" type="search" value="${escapeHtml(medicationQuery)}" placeholder="DCI, classe...">
      </label>
      <label class="field">
        <span>Classe pharmacologique</span>
        <select id="class-filter">
          ${classes.map((className) => `<option value="${escapeHtml(className)}" ${medicationClass === className ? 'selected' : ''}>${escapeHtml(className)}</option>`).join('')}
        </select>
      </label>
      <p class="muted pharmacy-help">${state.phase === 'treatment' ? 'Sélectionnez une ou plusieurs molécules, puis validez.' : 'La prescription sera disponible après validation du microorganisme.'}</p>
      <div id="medication-list" class="scroll-list medication-list">${medicationList()}</div>
      <button class="primary confirm-treatment" data-action="confirm-treatment" ${canConfirm ? '' : 'disabled'}>Valider la prescription (${state.treatmentIds.length})</button>
    </aside>`;
}

function renderMedicationList() {
  const list = document.querySelector('#medication-list');
  if (list) list.innerHTML = medicationList();
}

function render() {
  const activeStep = currentPhaseIndex();
  root.innerHTML = `
    <header class="topbar">
      <div class="brand"><span class="brand-cross">+</span> LABO INFECTIO</div>
      <label class="case-picker">
        <span>Cas clinique</span>
        <select id="case-select">
          ${cases.map((clinicalCase) => `<option value="${clinicalCase.id}" ${clinicalCase.id === currentCase.id ? 'selected' : ''}>${clinicalCase.number}. ${escapeHtml(clinicalCase.title)}</option>`).join('')}
        </select>
      </label>
      <button data-action="restart">↻ Recommencer</button>
    </header>
    <nav class="steps" aria-label="Progression">
      ${phaseSteps.map((step, index) => `<span class="step ${index === activeStep ? 'active' : ''} ${index < activeStep ? 'complete' : ''}">${index + 1}. ${step}</span>`).join('')}
    </nav>
    <main class="layout">
      ${patientPanel()}
      <section class="panel lab-panel">
        ${dialogue()}
        ${stations()}
        ${phaseContent()}
      </section>
      ${pharmacyPanel()}
    </main>
    <footer>Application pédagogique — ne remplace pas un avis médical.</footer>`;
}

root.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button || button.disabled) return;
  const { action, id } = button.dataset;
  if (action === 'begin') state = beginDiagnostics(state);
  if (action === 'run-test') state = performDiagnostic(state, currentCase, getDiagnostic(id));
  if (action === 'select-microorganism') state = selectMicroorganism(state, currentCase, id);
  if (action === 'confirm-microorganism') state = confirmMicroorganism(state, currentCase);
  if (action === 'toggle-medication') state = toggleTreatment(state, currentCase, getMedication(id));
  if (action === 'confirm-treatment') state = confirmTreatment(state, currentCase);
  if (action === 'advance') state = advanceTime(state, currentCase);
  if (action === 'return-lab') state = returnToLaboratory(state);
  if (action === 'restart') {
    state = createInitialState(currentCase);
    medicationQuery = '';
    medicationClass = 'Tous';
  }
  render();
});

root.addEventListener('input', (event) => {
  if (event.target.id === 'medication-search') {
    medicationQuery = event.target.value;
    renderMedicationList();
  }
});

root.addEventListener('change', (event) => {
  if (event.target.id === 'case-select') {
    currentCase = getCase(event.target.value);
    state = createInitialState(currentCase);
    medicationQuery = '';
    medicationClass = 'Tous';
    render();
  }
  if (event.target.id === 'class-filter') {
    medicationClass = event.target.value;
    renderMedicationList();
  }
});

render();
