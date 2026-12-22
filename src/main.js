import { cases, getCase } from '../cases/index.js';
import { diagnostics, diagnosticGroups, getDiagnostic } from '../data/diagnostics.js';
import { getMedication, getMedicationClasses, medications } from '../data/medications.js';
import { getMicroorganism, microorganismGroups, microorganisms } from '../data/microorganisms.js';
import { recommendations } from '../data/recommendations.js';
import { getSample, samples } from '../data/samples.js';
import {
  advanceTime,
  beginDiagnostics,
  confirmMicroorganism,
  confirmTreatment,
  createInitialState,
  dismissResult,
  formatDuration,
  getDiagnosticCost,
  getDiagnosticDuration,
  hasBacterialResult,
  hasResult,
  performDiagnostic,
  returnToLaboratory,
  selectMicroorganism,
  selectSample,
  toggleTreatment
} from './engine.js';
import { cabinetArt, patientArt } from './art.js';

const root = document.querySelector('#app');
let currentCase = cases[0];
let state = createInitialState(currentCase);
let medicationQuery = '';
let medicationClass = 'Tous';
let openCategory = null;
let bookOpen = false;
let microorganismQuery = '';
let microorganismFilter = 'Tous';

const phaseSteps = ['Présentation', 'Diagnostic', 'Traitement', 'Évolution'];
const icons = {
  biomol: '🧬',
  serum: '🧪',
  culture: '🫧',
  staining: '🔬',
  test: '⚗️',
  heart: '♥',
  blood: '🩸',
  urines: '💧',
  crachat: '🫁',
  swab: '👃',
  cervical: '🩺',
  lcr: '💉',
  book: '📖'
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[character]);
}

function icon(name) {
  return `<span class="lab-icon" aria-hidden="true">${icons[name] || '⚙️'}</span>`;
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

function sampleButton(sample) {
  const selected = state.selectedSampleId === sample.id;
  return `
    <button class="sample-choice ${selected ? 'selected' : ''}" data-action="select-sample" data-id="${sample.id}" aria-pressed="${selected}">
      ${icon(sample.icon)}
      <span>${escapeHtml(sample.label)}</span>
    </button>`;
}

function diagnosticButton(diagnostic, target = 'sample') {
  const sampleId = diagnostic.sampleIds.length === 0 ? null : state.selectedSampleId;
  const sampleAllowed = diagnostic.sampleIds.length === 0 || diagnostic.sampleIds.includes(sampleId);
  const done = hasResult(state, diagnostic.id, sampleId, target);
  const requiresCulture = target === 'culture' || (diagnostic.requiresAny || []).length > 0;
  const prerequisiteMet = !requiresCulture || hasBacterialResult(state, null, sampleId);
  const cost = getDiagnosticCost(currentCase, diagnostic, sampleId);
  const durationHours = getDiagnosticDuration(currentCase, diagnostic, sampleId);
  let actionLabel = target === 'culture' ? 'Sur culture' : diagnostic.staining ? 'Direct' : 'Réaliser';
  if (!sampleId && diagnostic.sampleIds.length > 0) actionLabel = 'Choisir un prélèvement';
  else if (!sampleAllowed) actionLabel = 'Prélèvement incompatible';
  else if (done) actionLabel = 'Terminé';
  else if (!prerequisiteMet) actionLabel = 'Culture positive requise';
  const disabled = state.phase !== 'diagnostics' || !sampleAllowed || done || !prerequisiteMet;
  return `
    <button class="choice diagnostic-choice ${done ? 'done' : ''}" data-action="run-test" data-id="${diagnostic.id}" data-target="${target}" ${disabled ? 'disabled' : ''}>
      <span>
        <strong>${escapeHtml(diagnostic.name)}</strong>
        <small>${cost} € · ${formatDuration(durationHours)}</small>
      </span>
      <em>${escapeHtml(actionLabel)}</em>
    </button>`;
}

function examCategories() {
  return diagnosticGroups.map((group) => {
    const items = group.diagnosticIds.map((id) => getDiagnostic(id)).filter(Boolean);
    const open = openCategory === group.id;
    return `
      <div class="exam-category ${open ? 'open' : ''}">
        <button class="category-button" data-action="toggle-category" data-id="${group.id}" aria-expanded="${open}">
          ${icon(group.icon)}
          <span>${escapeHtml(group.label)}</span>
        </button>
        <div class="category-submenu">
          ${items.map((diagnostic) => diagnostic.staining
            ? `<div class="staining-choices">${diagnosticButton(diagnostic, 'sample')}${diagnosticButton(diagnostic, 'culture')}</div>`
            : diagnosticButton(diagnostic)).join('')}
        </div>
      </div>`;
  }).join('');
}

function antibiogramTable(antibiogram) {
  return `
    <table class="antibiogram-table">
      <thead><tr><th>Antibiotique</th><th>S/R/I</th></tr></thead>
      <tbody>
        ${antibiogram.map((item) => {
          const medication = getMedication(item.medicationId);
          return `<tr><td>${escapeHtml(medication?.dci || item.medicationId)}</td><td><span class="sr-i ${item.result.toLowerCase()}">${item.result}</span></td></tr>`;
        }).join('')}
      </tbody>
    </table>`;
}

function resultsList() {
  const visibleResults = state.results
    .map((result, index) => ({ result, index }))
    .filter(({ index }) => !state.dismissedResultIndexes.includes(index));
  if (visibleResults.length === 0) {
    return '<p class="empty">Choisissez un prélèvement puis un examen. Les résultats s’afficheront ici. Les résultats masqués restent comptés dans les coûts.</p>';
  }
  return visibleResults.map(({ result, index }) => `
    <article class="result ${result.helpful ? 'helpful' : 'not-helpful'}">
      <button class="dismiss-result" data-action="dismiss-result" data-index="${index}" aria-label="Masquer ce résultat">×</button>
      <div class="result-title">
        <strong>${escapeHtml(result.name)}</strong>
        <span class="badge ${result.helpful ? 'sensitive' : ''}">${result.helpful ? 'Contributif' : 'Peu contributif'}</span>
      </div>
      <p class="muted">${escapeHtml(result.sampleLabel)} · ${result.target === 'culture' ? 'sur culture' : 'direct'}</p>
      ${result.testId === 'antibiogramme' && result.antibiogram?.length
        ? antibiogramTable(result.antibiogram)
        : `<p>${escapeHtml(result.result)}</p>`}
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
  const normalizedQuery = microorganismQuery.trim().toLocaleLowerCase('fr');
  const filtered = microorganisms.filter((microorganism) => {
    const matchesQuery = !normalizedQuery || microorganism.name.toLocaleLowerCase('fr').includes(normalizedQuery);
    const matchesFilter = microorganismFilter === 'Tous'
      || (['virus', 'parasite'].includes(microorganismFilter)
        ? microorganism.category === microorganismFilter
        : microorganism.gramGroup === microorganismFilter);
    return matchesQuery && matchesFilter;
  }).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  if (filtered.length === 0) return '<p class="empty">Aucun microorganisme ne correspond au filtre.</p>';
  return microorganismGroups.map((group) => {
    const groupMicroorganisms = filtered.filter((microorganism) => microorganism.category === group.category);
    if (groupMicroorganisms.length === 0) return '';
    let content = '';
    if (group.subgroups.length === 0) {
      content = groupMicroorganisms.map(microorganismChoice).join('');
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
        ${content}
      </section>`;
  }).join('');
}

function selectedChoice(iconName, label, type) {
  return `<span class="selected-choice" data-choice="${type}">${icon(iconName)}<span>${escapeHtml(label)}</span></span>`;
}

function sampleSelect() {
  const selectedSample = getSample(state.selectedSampleId);
  return `
    <label class="field">
      <span>Prélèvement</span>
      <select id="sample-select">
        <option value="">Choisir un prélèvement</option>
        ${samples.map((sample) => `<option value="${sample.id}" ${state.selectedSampleId === sample.id ? 'selected' : ''}>${escapeHtml(sample.label)}</option>`).join('')}
      </select>
      ${selectedSample ? selectedChoice(selectedSample.icon, selectedSample.label, 'sample') : ''}
    </label>`;
}

function examCategorySelect() {
  const selectedGroup = diagnosticGroups.find((group) => group.id === openCategory);
  return `
    <label class="field">
      <span>Type d’examen</span>
      <select id="exam-category-select">
        <option value="">Choisir une catégorie</option>
        ${diagnosticGroups.map((group) => `<option value="${group.id}" ${openCategory === group.id ? 'selected' : ''}>${escapeHtml(group.label)}</option>`).join('')}
      </select>
      ${selectedGroup ? selectedChoice(selectedGroup.icon, selectedGroup.label, 'category') : ''}
    </label>`;
}

function selectedExamItems() {
  const group = diagnosticGroups.find((item) => item.id === openCategory);
  if (!group) return '<p class="empty">Sélectionnez un type d’examen.</p>';
  return `
    <div class="category-submenu open">
      ${group.diagnosticIds.map((id) => getDiagnostic(id)).filter(Boolean).map((diagnostic) => diagnostic.staining
        ? `<div class="staining-choices">${diagnosticButton(diagnostic, 'sample')}${diagnosticButton(diagnostic, 'culture')}</div>`
        : diagnosticButton(diagnostic)).join('')}
    </div>`;
}

function diagnosticsPhase() {
  const selectedSample = getSample(state.selectedSampleId);
  const filters = [
    { id: 'Tous', label: 'Tous' },
    { id: 'gram-negatif', label: 'Bactéries Gram négatif' },
    { id: 'gram-positif', label: 'Bactéries Gram positif' },
    { id: 'autre', label: 'Autres colorations' },
    { id: 'virus', label: 'Virus' },
    { id: 'parasite', label: 'Parasites' }
  ];
  return `
    <div class="lab-workspace">
      <section class="lab-controls">
        ${sampleSelect()}
        ${examCategorySelect()}
        ${selectedExamItems()}
      </section>
      <section class="computer-window">
        <div class="computer-screen">
          <h3>Écran de résultats ${selectedSample ? `— ${escapeHtml(selectedSample.label)}` : ''}</h3>
          <div class="screen-results">${resultsList()}</div>
        </div>
      </section>
    </div>
    <section class="scroll-window diagnosis-window">
      <h3>Diagnostic : ${escapeHtml(currentCase.pathology.label)} → microorganisme</h3>
      <div class="microorganism-controls">
        <label class="field">
          <span>Rechercher un microorganisme</span>
          <input id="microorganism-search" type="search" value="${escapeHtml(microorganismQuery)}" placeholder="Nom du microorganisme">
        </label>
        <label class="field">
          <span>Filtrer</span>
          <select id="microorganism-filter">
            ${filters.map((filter) => `<option value="${filter.id}" ${microorganismFilter === filter.id ? 'selected' : ''}>${escapeHtml(filter.label)}</option>`).join('')}
          </select>
        </label>
      </div>
      <div id="microorganism-list" class="scroll-list microorganism-list">${microorganismList()}</div>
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
    const susceptibilityLabel = susceptibility === 'sensitive' ? 'Sensible' : susceptibility === 'resistant' ? 'Résistant' : 'Intermédiaire';
    return `
      <div class="medication-item">
        <button class="choice medication-choice ${selected ? 'selected' : ''}" data-action="toggle-medication" data-id="${medication.id}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''}>
          <span>
            <strong>${escapeHtml(medication.dci)}</strong>
            <small>${escapeHtml(medication.pharmacologicalClass)} · ${escapeHtml(medication.chemicalClass)}</small>
          </span>
          <span class="badges">
            ${selected ? '<span class="badge sensitive">Sélectionné</span>' : ''}
            ${susceptibility ? `<span class="badge ${susceptibility}">${susceptibilityLabel}</span>` : ''}
          </span>
        </button>
        <span class="medication-tooltip" role="tooltip">
          <strong>${escapeHtml(medication.dci)}</strong>
          <span>${escapeHtml(medication.pharmacologicalClass)} · ${escapeHtml(medication.chemicalClass)}</span>
          <span><strong>Effets indésirables :</strong> ${medication.adverseEffects.map(escapeHtml).join(' ; ')}</span>
          <a href="${escapeHtml(medication.adverseEffectsSource.url)}" target="_blank" rel="noopener">${escapeHtml(medication.adverseEffectsSource.label)}</a>
        </span>
      </div>`;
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

function bookPanel() {
  return `
    <div class="book-overlay">
      <section class="book-panel" role="dialog" aria-modal="true" aria-label="Livre des recommandations">
        <header class="book-header">
          <h2>${icon('book')} Livre des recommandations</h2>
          <button data-action="toggle-book">Fermer</button>
        </header>
        <div class="book-entries">
          ${recommendations.map((recommendation) => `
            <article class="book-entry">
              <h3>${escapeHtml(recommendation.title)}</h3>
              <p>${escapeHtml(recommendation.regimen)}</p>
              <a href="${escapeHtml(recommendation.url)}" target="_blank" rel="noopener">${escapeHtml(recommendation.source)}</a>
            </article>`).join('')}
        </div>
      </section>
    </div>`;
}

function moveMedicationTooltip(event) {
  const item = event.target.closest('.medication-item');
  if (!item || event.target.closest('.medication-tooltip')) return;
  const tooltip = item.querySelector('.medication-tooltip');
  if (!tooltip) return;
  const offset = 16;
  const margin = 8;
  const viewportWidth = globalThis.innerWidth || 1024;
  const viewportHeight = globalThis.innerHeight || 768;
  const width = tooltip.offsetWidth || 360;
  const height = tooltip.offsetHeight || 180;
  const left = event.clientX + offset + width > viewportWidth - margin
    ? Math.max(margin, event.clientX - width - offset)
    : event.clientX + offset;
  const top = event.clientY + offset + height > viewportHeight - margin
    ? Math.max(margin, event.clientY - height - offset)
    : event.clientY + offset;
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

function renderMedicationList() {
  const list = document.querySelector('#medication-list');
  if (list) list.innerHTML = medicationList();
}

function renderMicroorganismList() {
  const list = document.querySelector('#microorganism-list');
  if (list) list.innerHTML = microorganismList();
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
      <button class="book-button" data-action="toggle-book">${icon('book')} Recommandations</button>
      <button data-action="restart">↻ Recommencer</button>
    </header>
    <nav class="steps" aria-label="Progression">
      ${phaseSteps.map((step, index) => `<span class="step ${index === activeStep ? 'active' : ''} ${index < activeStep ? 'complete' : ''}">${index + 1}. ${step}</span>`).join('')}
    </nav>
    <main class="layout">
      ${patientPanel()}
      <section class="panel lab-panel">${dialogue()}${phaseContent()}</section>
      ${pharmacyPanel()}
    </main>
    <footer>Application pédagogique — ne remplace pas un avis médical.</footer>
    ${bookOpen ? bookPanel() : ''}`;
}

root.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button || button.disabled) return;
  const { action, id, target, index } = button.dataset;
  if (action === 'begin') state = beginDiagnostics(state);
  if (action === 'dismiss-result') state = dismissResult(state, Number(index));
  if (action === 'select-sample') {
    state = selectSample(state, id);
    openCategory = null;
  }
  if (action === 'toggle-category') openCategory = openCategory === id ? null : id;
  if (action === 'run-test') state = performDiagnostic(state, currentCase, getDiagnostic(id), state.selectedSampleId, target || 'sample');
  if (action === 'select-microorganism') state = selectMicroorganism(state, currentCase, id);
  if (action === 'confirm-microorganism') state = confirmMicroorganism(state, currentCase);
  if (action === 'toggle-medication') state = toggleTreatment(state, currentCase, getMedication(id));
  if (action === 'confirm-treatment') state = confirmTreatment(state, currentCase);
  if (action === 'advance') state = advanceTime(state, currentCase);
  if (action === 'return-lab') state = returnToLaboratory(state);
  if (action === 'toggle-book') bookOpen = !bookOpen;
  if (action === 'restart') {
    state = createInitialState(currentCase);
    medicationQuery = '';
    medicationClass = 'Tous';
    openCategory = null;
    bookOpen = false;
    microorganismQuery = '';
    microorganismFilter = 'Tous';
  }
  render();
});

root.addEventListener('pointermove', moveMedicationTooltip);

root.addEventListener('input', (event) => {
  if (event.target.id === 'medication-search') {
    medicationQuery = event.target.value;
    renderMedicationList();
  }
  if (event.target.id === 'microorganism-search') {
    microorganismQuery = event.target.value;
    renderMicroorganismList();
  }
});

root.addEventListener('change', (event) => {
  if (event.target.id === 'case-select') {
    currentCase = getCase(event.target.value);
    state = createInitialState(currentCase);
    medicationQuery = '';
    medicationClass = 'Tous';
    openCategory = null;
    microorganismQuery = '';
    microorganismFilter = 'Tous';
    render();
  }
  if (event.target.id === 'class-filter') {
    medicationClass = event.target.value;
    renderMedicationList();
  }
  if (event.target.id === 'sample-select') {
    state = selectSample(state, event.target.value);
    openCategory = null;
    render();
  }
  if (event.target.id === 'exam-category-select') {
    openCategory = event.target.value || null;
    render();
  }
  if (event.target.id === 'microorganism-filter') {
    microorganismFilter = event.target.value;
    renderMicroorganismList();
  }
});

render();
