import { cystitisCase } from './cystite.js';
import { endocarditisCase } from './endocardite.js';
import { tuberculosisCase } from './tuberculose.js';

export const cases = [cystitisCase, endocarditisCase, tuberculosisCase];

export function getCase(id) {
  return cases.find((clinicalCase) => clinicalCase.id === id);
}
