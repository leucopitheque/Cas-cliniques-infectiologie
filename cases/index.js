import { cystitisVariants } from './cystite.js';
import { endocarditisCase } from './endocardite.js';
import { tuberculosisCase } from './tuberculose.js';

export const cases = [...cystitisVariants, endocarditisCase, tuberculosisCase];

export function getCase(id) {
  return cases.find((clinicalCase) => clinicalCase.id === id);
}
