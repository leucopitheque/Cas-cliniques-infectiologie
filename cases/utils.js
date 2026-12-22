import { samples } from '../data/samples.js';
import { formatBiologyValue } from '../data/patientSafety.js';

export function sampleOutcomes(positiveSample, positiveOutcome) {
  return Object.fromEntries(samples.map((sample) => [
    sample.id,
    sample.id === positiveSample
      ? positiveOutcome
      : { result: `${sample.label} : examen non contributif.`, helpful: false }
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
