import { samples } from '../data/samples.js';
import { diagnostics } from '../data/diagnostics.js';
import { formatBiologyValue } from '../data/patientSafety.js';

export function sampleOutcomes(positiveSample, positiveOutcome) {
  const positiveSamples = Array.isArray(positiveSample) ? positiveSample : [positiveSample];
  return Object.fromEntries(samples.map((sample) => [
    sample.id,
    positiveSamples.includes(sample.id)
      ? positiveOutcome
      : { result: `${sample.label} : examen non contributif.`, helpful: false }
  ]));
}

export function defaultDiagnostics() {
  return Object.fromEntries(diagnostics.map((diagnostic) => [
    diagnostic.id,
    { result: `${diagnostic.name} non contributif dans ce contexte clinique.`, helpful: false }
  ]));
}

export function bloodDiagnostics(patient, helpful = true) {
  const biology = patient.biology || {};
  const value = (key) => formatBiologyValue(key, biology[key] ?? '—');
  return {
    nfs: {
      samples: sampleOutcomes('sang', {
        result: `NFS : leucocytes ${value('leukocytes')}, hémoglobine ${value('hemoglobin')}.`,
        helpful
      })
    },
    'bilan-bio': {
      samples: sampleOutcomes('sang', {
        result: `Bilan bio : CRP ${value('crp')}, DFG ${value('dfg')}, transaminases ${biology.transaminases || '—'}${typeof biology.transaminases === 'number' ? ' UI/L' : ''}.`,
        helpful
      })
    }
  };
}

export function makeAntibiogram(susceptibility, medicationIds) {
  const labels = { sensitive: 'S', resistant: 'R', intermediate: 'I' };
  return medicationIds.map((medicationId) => ({
    medicationId,
    result: labels[susceptibility[medicationId]] || 'I'
  }));
}
