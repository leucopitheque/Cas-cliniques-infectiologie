export const microorganisms = [
  {
    id: 'e-coli',
    name: 'Escherichia coli',
    morphology: 'Bacille',
    gram: 'Bacilles à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Négatif',
    typicalInfections: ['Infections urinaires', 'Bactériémies d’origine digestive']
  },
  {
    id: 'staphylococcus-aureus',
    name: 'Staphylococcus aureus',
    morphology: 'Cocci en amas',
    gram: 'Cocci à Gram positif en amas',
    catalase: 'Positif',
    oxidase: 'Négatif',
    typicalInfections: ['Endocardite', 'Bactériémie', 'Infections cutanées']
  },
  {
    id: 'staphylococcus-epidermidis',
    name: 'Staphylococcus epidermidis',
    morphology: 'Cocci en amas',
    gram: 'Cocci à Gram positif en amas',
    catalase: 'Positif',
    oxidase: 'Négatif',
    typicalInfections: ['Endocardite sur matériel', 'Infections de cathéter']
  },
  {
    id: 'staphylococcus-saprophyticus',
    name: 'Staphylococcus saprophyticus',
    morphology: 'Cocci en amas',
    gram: 'Cocci à Gram positif en amas',
    catalase: 'Positif',
    oxidase: 'Négatif',
    typicalInfections: ['Cystite de la jeune femme']
  },
  {
    id: 'enterococcus-faecalis',
    name: 'Enterococcus faecalis',
    morphology: 'Cocci en paires ou chaînettes',
    gram: 'Cocci à Gram positif en paires ou chaînettes',
    catalase: 'Négatif',
    oxidase: 'Négatif',
    typicalInfections: ['Endocardite', 'Infections urinaires']
  },
  {
    id: 'streptococcus-pneumoniae',
    name: 'Streptococcus pneumoniae',
    morphology: 'Diplocoques',
    gram: 'Diplocoques à Gram positif',
    catalase: 'Négatif',
    oxidase: 'Négatif',
    typicalInfections: ['Pneumonie', 'Meningite']
  },
  {
    id: 'streptococcus-pyogenes',
    name: 'Streptococcus pyogenes',
    morphology: 'Cocci en chaînettes',
    gram: 'Cocci à Gram positif en chaînettes',
    catalase: 'Négatif',
    oxidase: 'Négatif',
    typicalInfections: ['Angine', 'Infections cutanées']
  },
  {
    id: 'pseudomonas-aeruginosa',
    name: 'Pseudomonas aeruginosa',
    morphology: 'Bacille',
    gram: 'Bacilles à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Positif',
    typicalInfections: ['Infections nosocomiales', 'Infections pulmonaires']
  },
  {
    id: 'klebsiella-pneumoniae',
    name: 'Klebsiella pneumoniae',
    morphology: 'Bacille',
    gram: 'Bacilles à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Négatif',
    typicalInfections: ['Pneumonie', 'Infections urinaires']
  },
  {
    id: 'proteus-mirabilis',
    name: 'Proteus mirabilis',
    morphology: 'Bacille',
    gram: 'Bacilles à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Négatif',
    typicalInfections: ['Infections urinaires']
  },
  {
    id: 'neisseria-gonorrhoeae',
    name: 'Neisseria gonorrhoeae',
    morphology: 'Diplocoques',
    gram: 'Diplocoques à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Positif',
    typicalInfections: ['Urétrite', 'Cervicite']
  },
  {
    id: 'mycobacterium-tuberculosis',
    name: 'Mycobacterium tuberculosis',
    morphology: 'Bacille acido-alcoolo-résistant',
    gram: 'Non coloré classiquement, bacille acido-alcoolo-résistant',
    catalase: 'Positif',
    oxidase: 'Négatif',
    typicalInfections: ['Tuberculose pulmonaire', 'Tuberculose disséminée']
  },
  {
    id: 'chlamydia-trachomatis',
    name: 'Chlamydia trachomatis',
    morphology: 'Bacille intracellulaire obligatoire',
    gram: 'Non visible à la coloration de Gram',
    catalase: 'Non applicable',
    oxidase: 'Non applicable',
    typicalInfections: ['Urétrite', 'Cervicite']
  }
];

export function getMicroorganism(id) {
  return microorganisms.find((microorganism) => microorganism.id === id);
}

export function microorganismResult(microorganismId, testId) {
  const microorganism = getMicroorganism(microorganismId);
  const labels = {
    gram: 'Coloration de Gram',
    catalase: 'Test de catalase',
    oxidase: 'Test d’oxydase'
  };
  if (!microorganism || !labels[testId]) {
    throw new Error(`Résultat microbiologique inconnu : ${microorganismId}/${testId}`);
  }
  return `${labels[testId]} : ${microorganism[testId]}.`;
}
