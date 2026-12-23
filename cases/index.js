import { cystitisVariants } from './cystite.js';
import { endocarditisCase } from './endocardite.js';
import { tuberculosisCase } from './tuberculose.js';
import { chlamydiaVariants } from './chlamydia.js';
import { syphilisCase } from './syphilis.js';
import { gonorrheaCase } from './gonorrhea.js';
import { meningitisVariants } from './meningite.js';

export const cases = [
  ...cystitisVariants,
  endocarditisCase,
  tuberculosisCase,
  ...chlamydiaVariants,
  syphilisCase,
  gonorrheaCase,
  ...meningitisVariants
];

export function getCase(id) {
  return cases.find((clinicalCase) => clinicalCase.id === id);
}

export function getRandomCase(random = Math.random, excludeId = null) {
  const alternatives = cases.filter((clinicalCase) => clinicalCase.id !== excludeId);
  const pool = alternatives.length > 0 ? alternatives : cases;
  const index = Math.min(pool.length - 1, Math.max(0, Math.floor(random() * pool.length)));
  return pool[index];
}
