import { cystitisCase } from './cystite.js';

export const cases = [cystitisCase];

export function getCase(id) {
  return cases.find((clinicalCase) => clinicalCase.id === id);
}
