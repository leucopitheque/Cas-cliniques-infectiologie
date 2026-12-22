import { samples } from '../data/samples.js';

export function sampleOutcomes(positiveSample, positiveOutcome) {
  return Object.fromEntries(samples.map((sample) => [
    sample.id,
    sample.id === positiveSample
      ? positiveOutcome
      : { result: `${sample.label} : examen non contributif.`, helpful: false }
  ]));
}

export function makeAntibiogram(susceptibility, medicationIds) {
  const labels = { sensitive: 'S', resistant: 'R', intermediate: 'I' };
  return medicationIds.map((medicationId) => ({
    medicationId,
    result: labels[susceptibility[medicationId]] || 'I'
  }));
}
