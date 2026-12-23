import { cases, getCase, getRandomCase } from '../cases/index.js';
import { diagnostics, diagnosticGroups, getDiagnostic } from '../data/diagnostics.js';
import { getMedication, getMedicationClasses, medications } from '../data/medications.js';
import { getMicroorganism, microorganismGroups, microorganisms } from '../data/microorganisms.js';
import { recommendations } from '../data/recommendations.js';
import { getSample, samples } from '../data/samples.js';
import {
  formatBiologyValue,
  getConditionLabel,
  getPatientMedicationLabel,
  monitoringOptions
} from '../data/patientSafety.js';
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
  getMedicationSafetyIssues,
  getMonitoringLabel,
  getOptionalMonitoring,
  getPatientConditions,
  getRequiredMonitoring,
  getTreatmentSafetyIssues,
  hasBacterialResult,
  hasResult,
  performDiagnostic,
  returnToLaboratory,
  selectMicroorganism,
  selectPcrTarget,
  selectSample,
  toggleMonitoring,
  toggleTreatment,
  undoLastAction
} from './engine.js';
import { cabinetArt, doctorArt, patientArt } from './art.js';

const root = document.querySelector('#app');
let currentCase = cases[0];
let state = createInitialState(currentCase);
let randomCaseMode = false;
let medicationQuery = '';
let medicationClass = 'Tous';
let openCategory = null;
let bookOpen = false;
let microorganismQuery = '';
let microorganismFilter = 'Tous';

const phaseSteps = ['Présentation', 'Diagnostic', 'Traitement', 'Évolution'];
const doctorJokes = {
  'cystite-lea-e-coli': 'Trente ans, des brûlures et zéro fièvre : au moins, elle n’a pas besoin de consulter pour le moral.',
  'cystite-sarah-pseudomonas': 'Hospitalisation récente : le lit lui a offert un séjour, et quelques colocataires bactériens.',
  'cystite-karim-e-coli': 'Une cystite chez un homme : la médecine a enfin trouvé un moyen de faire peur aux deux sexes.',
  'endocardite-infectieuse': 'Soixante-deux ans, un nouveau souffle et de la fièvre : le cœur fait visiblement des siennes.',
  'tuberculose-pulmonaire': 'Trois semaines de toux : le poumon a demandé une prolongation de congé.',
  'chlamydia-urogenitale': 'Brûlures et écoulement : son appareil urogénital fait clairement la grève.',
  'chlamydia-salphingite': 'Une salpingite, c’est comme un couple : quand ça chauffe, il faut appeler le labo.',
  'syphilis-pallidum': 'Un chancre indolore : la nature a au moins évité de compliquer les choses.',
  'gonorrhee-neisseria': 'Écoulement purulent : le labo va enfin avoir du travail, et Maya aussi.',
  'meningite-listeria': 'Soixante-douze ans et des méninges : le patient a accumulé les mauvais jours.',
  'meningite-meningocoque': 'Une éruption petéchiale : la peau participe au spectacle, sans simplifier le travail du labo.',
  'meningite-pneumocoque': 'Des céphalées et de la photophobie : même la lumière semble vouloir en finir.',
  'meningite-haemophilus': 'Huit ans et de la somnolence : le laboratoire va devoir faire les gros yeux.'
};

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
  book: '📖',
  dice: '🎲',
  undo: '↶'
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
  const patient = currentCase.patient;
  const conditions = getPatientConditions(currentCase);
  const currentMedications = patient.currentMedications || patient.treatments || [];
  const biology = patient.biology || {};
  const biologyItems = [
    ['leukocytes', 'Leucocytes'],
    ['hemoglobin', 'Hémoglobine'],
    ['crp', 'CRP'],
    ['dfg', 'DFG'],
    ['transaminases', 'Transaminases']
  ];
  return `
    <section class="panel patient-panel">
      <div class="panel-heading">
        <span class="pixel-dot"></span>
        <h2>Dossier patient</h2>
      </div>
      <div class="patient-art">${patientArt(state.patientStatus, patient.sex, patient.skin)}</div>
      <h3>${escapeHtml(patient.name)}, ${patient.age} ans</h3>
      <p class="muted">${randomCaseMode ? 'Cas clinique mystère' : `Cas n°${currentCase.number}`} · ${escapeHtml(currentCase.level)}</p>
      <ul class="symptoms">
        ${patient.symptoms.map((symptom) => `<li>${escapeHtml(symptom)}</li>`).join('')}
      </ul>
      <div class="status-row">
        <span class="badge ${state.patientStatus}">${statusLabel(state.patientStatus)}</span>
        <span>Jour ${state.day} · ${formatDuration(state.patientHours)}</span>
      </div>
      <p class="patient-biology-summary">CRP ${escapeHtml(formatBiologyValue('crp', biology.crp ?? '—'))} · DFG ${escapeHtml(formatBiologyValue('dfg', biology.dfg ?? '—'))}</p>
      <details class="patient-data">
        <summary>Biologie et traitements</summary>
        <div class="biology-grid">
          ${biologyItems.map(([id, label]) => `<span><small>${label}</small><strong>${escapeHtml(formatBiologyValue(id, biology[id] ?? '—'))}</strong></span>`).join('')}
        </div>
        <p><strong>Traitements en cours :</strong> ${currentMedications.length > 0 ? currentMedications.map((id) => escapeHtml(getPatientMedicationLabel(id))).join(', ') : 'Aucun'}</p>
        <p><strong>Contre-indications :</strong> ${conditions.length > 0 ? conditions.map((id) => escapeHtml(getConditionLabel(id))).join(', ') : 'Aucune signalée'}</p>
      </details>
      <div class="resources">
        <span>Examens : ${state.spent} €</span>
        <span>Diagnostic : ${formatDuration(state.timeSpent)}</span>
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
  const pcrTargetMissing = diagnostic.id === 'pcr' && !state.pcrTargetId;
  const done = hasResult(state, diagnostic.id, sampleId, target, diagnostic.id === 'pcr' ? state.pcrTargetId : null);
  const requiresCulture = target === 'culture' || (diagnostic.requiresAny || []).length > 0;
  const prerequisiteMet = !requiresCulture || hasBacterialResult(state, null, sampleId);
  const cost = getDiagnosticCost(currentCase, diagnostic, sampleId);
  const durationHours = getDiagnosticDuration(currentCase, diagnostic, sampleId);
  let actionLabel = target === 'culture' ? 'Sur culture' : diagnostic.staining ? 'Direct' : 'Réaliser';
  if (pcrTargetMissing) actionLabel = 'Choisir une cible';
  else if (!sampleId && diagnostic.sampleIds.length > 0) actionLabel = 'Choisir un prélèvement';
  else if (!sampleAllowed) actionLabel = 'Prélèvement incompatible';
  else if (done) actionLabel = 'Terminé';
  else if (!prerequisiteMet) actionLabel = 'Culture positive requise';
  const disabled = state.phase !== 'diagnostics' || !sampleAllowed || done || !prerequisiteMet || pcrTargetMissing;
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
      </div>
      <p class="muted">${escapeHtml(result.sampleLabel)} · ${result.target === 'culture' ? 'sur culture' : 'direct'}${result.pcrTargetLabel ? ` · Cible PCR : ${escapeHtml(result.pcrTargetLabel)}` : ''}</p>
      ${result.testId === 'antibiogramme' && result.antibiogram?.length
        ? antibiogramTable(result.antibiogram)
        : `<p>${escapeHtml(result.result)}</p>`}
      <div class="result-footer">
        <span class="muted">Coût : ${result.cost} € · Délai : ${formatDuration(result.durationHours)}</span>
        <span class="badge ${result.helpful ? 'sensitive' : ''}">${result.helpful ? 'Contributif' : 'Peu contributif'}</span>
      </div>
    </article>`).join('');
}

function microorganismTooltip(microorganism) {
  const categoryLabels = { bacterie: 'Bactérie', virus: 'Virus', parasite: 'Parasite' };
  const gramLabels = { 'gram-negatif': 'Gram négatif', 'gram-positif': 'Gram positif', autre: 'Autre coloration' };
  return `
    <span class="microorganism-tooltip" role="tooltip">
      <strong>${escapeHtml(microorganism.name)}</strong>
      <span>${escapeHtml(categoryLabels[microorganism.category] || microorganism.category)} · ${escapeHtml(gramLabels[microorganism.gramGroup] || 'Classification non renseignée')}</span>
      <span><strong>Morphologie :</strong> ${escapeHtml(microorganism.morphology || 'Non renseignée')}</span>
      <span><strong>Coloration :</strong> ${escapeHtml(microorganism.gram || 'Non renseignée')}</span>
      ${microorganism.habitat ? `<span><strong>Habitat :</strong> ${escapeHtml(microorganism.habitat)}</span>` : ''}
      ${microorganism.transmission ? `<span><strong>Transmission :</strong> ${escapeHtml(microorganism.transmission)}</span>` : ''}
      <span><strong>Catalase / oxydase :</strong> ${escapeHtml(microorganism.catalase || 'Non renseigné')} / ${escapeHtml(microorganism.oxidase || 'Non renseigné')}</span>
    </span>`;
}

function microorganismChoice(microorganism) {
  const selected = state.selectedMicroorganismId === microorganism.id;
  return `
    <div class="microorganism-item">
      <button class="choice microorganism-choice ${selected ? 'selected' : ''}" data-action="select-microorganism" data-id="${microorganism.id}" aria-pressed="${selected}">
        <span class="radio-pixel"></span>
        <span>${escapeHtml(microorganism.name)}</span>
      </button>
      ${microorganismTooltip(microorganism)}
    </div>`;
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

function pcrTargetSelect() {
  const selected = getMicroorganism(state.pcrTargetId);
  const options = [...microorganisms].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  return `
    <label class="field">
      <span>Cible de la PCR</span>
      <select id="pcr-target-select">
        <option value="">Choisir un microorganisme</option>
        ${options.map((microorganism) => `<option value="${microorganism.id}" ${state.pcrTargetId === microorganism.id ? 'selected' : ''}>${escapeHtml(microorganism.name)}</option>`).join('')}
      </select>
      ${selected ? selectedChoice('biomol', selected.name, 'pcr-target') : ''}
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
        ${openCategory === 'biologie-moleculaire' ? pcrTargetSelect() : ''}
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
      <h3>Identifier le microorganisme</h3>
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

function monitoringSelector() {
  return `
    <section class="monitoring-panel">
      <h3>Suivi biologique après traitement</h3>
      <p class="muted">Choisissez vous-même les contrôles nécessaires pour ce traitement.</p>
      <div class="monitoring-choices">
        ${monitoringOptions.map((option) => {
          const selected = state.monitoringIds.includes(option.id);
          return `<button class="choice monitoring-choice ${selected ? 'selected' : ''}" data-action="toggle-monitoring" data-id="${option.id}" role="checkbox" aria-checked="${selected}" ${option.title ? `title="${escapeHtml(option.title)}"` : ''}>
            <span>${escapeHtml(option.label)}</span>
          </button>`;
        }).join('')}
      </div>
      <p class="muted">Suivi sélectionné : ${state.monitoringIds.length > 0 ? state.monitoringIds.map(getMonitoringLabel).map(escapeHtml).join(', ') : 'aucun'}</p>
    </section>`;
}

function requiredMonitoringLabel() {
  const required = getRequiredMonitoring(currentCase, state.treatmentIds);
  return required.length > 0
    ? required.map(getMonitoringLabel).map(escapeHtml).join(', ')
    : 'Aucun suivi spécifique';
}

function optionalMonitoringLabel() {
  const optional = getOptionalMonitoring(currentCase, state.treatmentIds);
  return optional.length > 0 ? optional.map(getMonitoringLabel).map(escapeHtml).join(', ') : '';
}

function treatmentSafetyWarnings() {
  const issues = getTreatmentSafetyIssues(currentCase, state.treatmentIds);
  if (issues.length === 0) return '';
  return `<div class="safety-warning" role="alert">${issues.map((issue) => `<p>${escapeHtml(issue.message)}</p>`).join('')}</div>`;
}

function phaseContent() {
  if (state.phase === 'presentation') {
    const title = randomCaseMode ? 'Cas clinique mystère' : currentCase.title;
    const doctorJoke = doctorJokes[currentCase.id] || 'Le patient est en vie : c’est déjà un point pour le laboratoire.';
    return `
      <section class="phase-card presentation-card">
        <span class="badge badge-pink">${randomCaseMode ? 'Tirage au sort' : `Cas n°${currentCase.number}`}</span>
        <h2>${escapeHtml(title)}</h2>
        <div class="doctor-brief">
          <div class="doctor-art">${doctorArt()}</div>
          <div class="doctor-dialogue">
            <h3>Dr Maison</h3>
            <p><strong>Symptomatologie :</strong> ${escapeHtml(currentCase.patient.presentation)}</p>
            <p><strong>Contexte :</strong> ${escapeHtml(currentCase.patient.context || currentCase.introduction)}</p>
            <p class="doctor-joke">« ${escapeHtml(doctorJoke)} »</p>
          </div>
        </div>
        <p class="muted">Durée estimée : ${escapeHtml(currentCase.duration)}</p>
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
        <p>Microorganisme : <strong>${escapeHtml(selectedMicroorganism()?.name || '')}</strong></p>
        <p>Sélectionnez une ou plusieurs molécules dans l’armoire à pharmacie, puis validez la prescription.</p>
        <p class="prescription">${prescribed.length > 0 ? prescribed.map((medication) => escapeHtml(medication.dci)).join(' + ') : 'Aucune molécule sélectionnée'}</p>
        ${treatmentSafetyWarnings()}
        ${monitoringSelector()}
      </section>`;
  }
  if (state.phase === 'evolution') {
    const prescribed = selectedMedications();
    return `
      <section class="phase-card">
        <h2>Traitement prescrit</h2>
        <p class="prescription">${prescribed.map((medication) => escapeHtml(medication.dci)).join(' + ')}</p>
        <p class="muted">Suivi biologique : ${state.monitoringIds.length > 0 ? state.monitoringIds.map(getMonitoringLabel).map(escapeHtml).join(', ') : 'aucun'}</p>
        <button class="primary" data-action="advance">Faire avancer de ${currentCase.evolution.delayDays} jours</button>
      </section>`;
  }
  const prescribed = selectedMedications();
  return `
    <section class="phase-card outcome ${state.patientStatus}">
      <h2>${statusLabel(state.patientStatus)}</h2>
      <p>${escapeHtml(state.message)}</p>
      <p class="muted">Traitement : ${prescribed.map((medication) => escapeHtml(medication.dci)).join(' + ')} · Jour ${state.day}</p>
      <p class="muted">Suivi biologique : ${state.monitoringIds.length > 0 ? state.monitoringIds.map(getMonitoringLabel).map(escapeHtml).join(', ') : 'aucun'}</p>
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
        <p><strong>Diagnostic final :</strong> ${escapeHtml(currentCase.pathology.label)} à ${escapeHtml(getMicroorganism(currentCase.microorganismId)?.name || '')}</p>
        <p><strong>Durée(s) de référence :</strong> ${escapeHtml(currentCase.treatmentDuration)}</p>
        <p><strong>Suivi biologique nécessaire :</strong> ${requiredMonitoringLabel()}</p>
        ${optionalMonitoringLabel() ? `<p><strong>Suivi optionnel possible :</strong> ${optionalMonitoringLabel()}</p>` : ''}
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
    const safetyIssues = state.phase === 'treatment'
      ? getMedicationSafetyIssues(currentCase, medication, state.treatmentIds)
      : [];
    const unsafe = safetyIssues.length > 0 && !selected;
    const disabled = state.phase !== 'treatment';
    const susceptibilityLabel = susceptibility === 'sensitive' ? 'Sensible' : susceptibility === 'resistant' ? 'Résistant' : 'Intermédiaire';
    return `
      <div class="medication-item ${unsafe ? 'unsafe' : ''}">
        <button class="choice medication-choice ${selected ? 'selected' : ''} ${unsafe ? 'unsafe' : ''}" data-action="toggle-medication" data-id="${medication.id}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''}>
          <span>
            <strong>${escapeHtml(medication.dci)}</strong>
            <small>${escapeHtml(medication.pharmacologicalClass)} · ${escapeHtml(medication.chemicalClass)}</small>
          </span>
          <span class="badges">
            ${selected ? '<span class="badge sensitive">Sélectionné</span>' : ''}
            ${unsafe ? `<span class="badge danger">${safetyIssues.some((issue) => issue.type === 'interaction') ? 'Interaction' : 'Contre-indiqué'}</span>` : ''}
            ${susceptibility ? `<span class="badge ${susceptibility}">${susceptibilityLabel}</span>` : ''}
          </span>
        </button>
        <span class="medication-tooltip" role="tooltip">
          <strong>${escapeHtml(medication.dci)}</strong>
          <span>${escapeHtml(medication.pharmacologicalClass)} · ${escapeHtml(medication.chemicalClass)}</span>
          ${safetyIssues.length > 0 ? `<span class="tooltip-warning">${safetyIssues.map((issue) => escapeHtml(issue.message)).join(' ')}</span>` : ''}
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

function moveHoverTooltip(event) {
  const item = event.target.closest('.medication-item, .microorganism-item');
  if (!item || event.target.closest('.medication-tooltip, .microorganism-tooltip')) return;
  const tooltip = item.querySelector('.medication-tooltip, .microorganism-tooltip');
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

function resetInterface() {
  medicationQuery = '';
  medicationClass = 'Tous';
  openCategory = null;
  bookOpen = false;
  microorganismQuery = '';
  microorganismFilter = 'Tous';
}

function render() {
  const activeStep = currentPhaseIndex();
  root.innerHTML = `
    <header class="topbar">
      <div class="brand"><span class="brand-cross">+</span> LABO INFECTIO</div>
      ${randomCaseMode
        ? `<div class="case-picker random-case-picker"><span>Cas clinique</span><strong>Mystère</strong><button data-action="choose-case">Choisir</button></div>`
        : `<label class="case-picker">
        <span>Cas clinique</span>
        <select id="case-select">
          ${cases.map((clinicalCase) => `<option value="${clinicalCase.id}" ${clinicalCase.id === currentCase.id ? 'selected' : ''}>${clinicalCase.number}. ${escapeHtml(clinicalCase.title)}</option>`).join('')}
        </select>
      </label>`}
      <button data-action="random-case" title="Tirer un cas clinique au hasard">${icon('dice')} Au hasard</button>
      <button data-action="undo" ${state.undoStack.length > 0 ? '' : 'disabled'} title="Annuler la dernière action">${icon('undo')} Annuler</button>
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
    <footer>Made with passion by Hubert Dupont</footer>
    ${bookOpen ? bookPanel() : ''}`;
}

root.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button || button.disabled) return;
  const { action, id, target, index } = button.dataset;
  if (action === 'random-case') {
    currentCase = getRandomCase(Math.random, currentCase.id);
    randomCaseMode = true;
    state = createInitialState(currentCase);
    resetInterface();
  }
  if (action === 'choose-case') randomCaseMode = false;
  if (action === 'undo') state = undoLastAction(state);
  if (action === 'toggle-monitoring') state = toggleMonitoring(state, currentCase, id);
  if (action === 'begin') state = beginDiagnostics(state);
  if (action === 'dismiss-result') state = dismissResult(state, Number(index));
  if (action === 'select-sample') {
    state = selectSample(state, id);
    openCategory = null;
  }
  if (action === 'toggle-category') openCategory = openCategory === id ? null : id;
  if (action === 'run-test') state = performDiagnostic(state, currentCase, getDiagnostic(id), state.selectedSampleId, target || 'sample', state.pcrTargetId);
  if (action === 'select-microorganism') state = selectMicroorganism(state, currentCase, id);
  if (action === 'confirm-microorganism') state = confirmMicroorganism(state, currentCase);
  if (action === 'toggle-medication') state = toggleTreatment(state, currentCase, getMedication(id));
  if (action === 'confirm-treatment') state = confirmTreatment(state, currentCase);
  if (action === 'advance') state = advanceTime(state, currentCase);
  if (action === 'return-lab') state = returnToLaboratory(state);
  if (action === 'toggle-book') bookOpen = !bookOpen;
  if (action === 'restart') {
    state = createInitialState(currentCase);
    resetInterface();
  }
  render();
});

root.addEventListener('pointermove', moveHoverTooltip);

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
    randomCaseMode = false;
    state = createInitialState(currentCase);
    resetInterface();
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
  if (event.target.id === 'pcr-target-select') {
    state = selectPcrTarget(state, event.target.value);
    render();
  }
  if (event.target.id === 'microorganism-filter') {
    microorganismFilter = event.target.value;
    renderMicroorganismList();
  }
});

render();
