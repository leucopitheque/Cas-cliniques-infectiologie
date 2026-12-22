import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cases } from '../cases/index.js';
import { cystitisVariants } from '../cases/cystite.js';
import { diagnostics } from '../data/diagnostics.js';
import { medications } from '../data/medications.js';
import {
  getMicroorganism,
  microorganismGroups,
  microorganisms,
  microorganismCultureResult,
  microorganismGramResult
} from '../data/microorganisms.js';
import { cabinetArt, medicineBoxArt, microscopeArt, patientArt, pcrArt } from '../src/art.js';

test('les identifiants et numéros de cas sont uniques et ordonnés', () => {
  const ids = cases.map((clinicalCase) => clinicalCase.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(cases.map((clinicalCase) => clinicalCase.number), ['1A', '1B', '1C', 2, 3]);
});

test('la cystite propose plusieurs patients, microorganismes et prises en charge', () => {
  assert.equal(cystitisVariants.length, 3);
  assert.deepEqual(cystitisVariants.map((clinicalCase) => clinicalCase.patient.sex), ['female', 'female', 'male']);
  assert.deepEqual(
    [...new Set(cystitisVariants.map((clinicalCase) => clinicalCase.microorganismId))].sort(),
    ['e-coli', 'pseudomonas-aeruginosa']
  );
  assert.ok(cystitisVariants.every((clinicalCase) => clinicalCase.family === 'cystite'));
});

test('chaque diagnostic a un coût et un délai', () => {
  for (const diagnostic of diagnostics) {
    assert.equal(typeof diagnostic.cost, 'number');
    assert.ok(diagnostic.cost >= 0);
    assert.equal(typeof diagnostic.durationHours, 'number');
    assert.ok(diagnostic.durationHours >= 0);
  }
});

test('chaque cas définit un résultat pour chaque diagnostic du catalogue', () => {
  for (const clinicalCase of cases) {
    for (const diagnostic of diagnostics) {
      assert.ok(clinicalCase.diagnostics[diagnostic.id], `${clinicalCase.id} : ${diagnostic.id}`);
      assert.equal(typeof clinicalCase.diagnostics[diagnostic.id].result, 'string');
      assert.equal(typeof clinicalCase.diagnostics[diagnostic.id].helpful, 'boolean');
    }
  }
});

test('chaque cas associe une pathologie à un microorganisme et à des schémas effectifs', () => {
  for (const clinicalCase of cases) {
    assert.equal(typeof clinicalCase.pathology.label, 'string');
    assert.ok(getMicroorganism(clinicalCase.microorganismId));
    assert.equal(typeof clinicalCase.treatmentDuration, 'string');
    assert.ok(clinicalCase.effectiveRegimens.length > 0);
    for (const regimen of clinicalCase.effectiveRegimens) {
      assert.ok(regimen.length > 0);
      for (const medicationId of regimen) {
        assert.ok(medications.some((medication) => medication.id === medicationId));
        assert.notEqual(clinicalCase.susceptibility[medicationId], 'resistant');
      }
    }
    for (const medicationId of Object.keys(clinicalCase.susceptibility)) {
      assert.ok(medications.some((medication) => medication.id === medicationId));
      assert.ok(['sensitive', 'resistant'].includes(clinicalCase.susceptibility[medicationId]));
    }
  }
});

test('les catalogues ont des identifiants uniques et la banque contient les 19 bactéries', () => {
  const medicationIds = medications.map((medication) => medication.id);
  const diagnosticIds = diagnostics.map((diagnostic) => diagnostic.id);
  const microorganismIds = microorganisms.map((microorganism) => microorganism.id);
  assert.equal(new Set(medicationIds).size, medicationIds.length);
  assert.equal(new Set(diagnosticIds).size, diagnosticIds.length);
  assert.equal(new Set(microorganismIds).size, microorganismIds.length);
  assert.equal(microorganisms.filter((microorganism) => microorganism.category === 'bacterie').length, 19);
  assert.deepEqual(microorganismGroups.map((group) => group.category), ['bacterie', 'virus', 'parasite']);
});

test('les prérequis des diagnostics existent dans le catalogue', () => {
  for (const diagnostic of diagnostics) {
    for (const prerequisite of diagnostic.requiresAny || []) {
      assert.ok(diagnostics.some((item) => item.id === prerequisite));
    }
  }
});

test('la banque génère Gram et intègre catalase et oxydase dans la culture', () => {
  assert.match(microorganismGramResult('e-coli'), /Gram négatif/);
  assert.match(microorganismCultureResult('e-coli'), /Catalase : positif, oxydase : négatif/);
  assert.match(microorganismGramResult('mycobacterium-tuberculosis'), /BAAR/);
  assert.match(microorganismCultureResult('staphylococcus-aureus'), /Catalase : positif, oxydase : négatif/);
});

test('catalase et oxydase ne sont pas des examens séparés et aucun indice de première intention n’est affiché', () => {
  assert.equal(diagnostics.some((diagnostic) => diagnostic.id === 'catalase'), false);
  assert.equal(diagnostics.some((diagnostic) => diagnostic.id === 'oxidase'), false);
  const source = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /1ère intention|firstLineMedicationId/);
});

test('les illustrations pixelisées produisent des SVG valides', () => {
  const illustrations = [
    patientArt(),
    patientArt('aggrave'),
    patientArt('stable', 'male', 'medium'),
    patientArt('stable', 'female', 'dark'),
    microscopeArt(),
    pcrArt(),
    medicineBoxArt(),
    cabinetArt()
  ];
  for (const illustration of illustrations) {
    assert.match(illustration, /^<svg /);
    assert.match(illustration, /<\/svg>$/);
    assert.doesNotMatch(illustration, /<rect x "/);
  }
});
