import { cystitisCase } from './cystite.js';
import { endocarditisCase } from './endocardite.js';

export const cases = [cystitisCase, endocarditisCase];

export function getCase(id) {
  return cases.find((clinicalCase) => clinicalCase.id === id);
}
