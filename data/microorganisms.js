export const microorganismGroups = [
  {
    id: 'bacteries',
    label: 'Bactéries',
    category: 'bacterie',
    subgroups: [
      { id: 'gram-negatif', label: 'Gram négatif' },
      { id: 'gram-positif', label: 'Gram positif' },
      { id: 'autre', label: 'Autre coloration / particularité' }
    ]
  },
  { id: 'virus', label: 'Virus', category: 'virus', subgroups: [] },
  { id: 'parasites', label: 'Parasites', category: 'parasite', subgroups: [] }
];

export const microorganisms = [
  {
    id: 'campylobacter-jejuni',
    name: 'Campylobacter jejuni',
    category: 'bacterie',
    gramGroup: 'gram-negatif',
    morphology: 'Bacille courbé',
    gram: 'Bacilles courbés à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Positif',
    typicalInfections: ['Gastro-entérite']
  },
  {
    id: 'chlamydia-trachomatis',
    name: 'Chlamydia trachomatis',
    category: 'bacterie',
    gramGroup: 'autre',
    morphology: 'Bacille intracellulaire obligatoire',
    gram: 'Non visible à la coloration de Gram',
    catalase: 'Non applicable',
    oxidase: 'Non applicable',
    typicalInfections: ['Urétrite', 'Cervicite'],
    habitat: 'Pathogène humain exclusif, dans les cellules épithéliales urogénitales.',
    transmission: 'Voie sexuelle et transmission mère-enfant pendant l’accouchement.',
    culture: 'Culture cellulaire spécialisée non utilisée en routine ; privilégier les NAAT sur urine ou prélèvement génital.',
    diagnostic: 'NAAT (PCR) sur urine ou prélèvement urogénital ; rechercher une coinfection à Neisseria gonorrhoeae.'
  },
  {
    id: 'clostridioides-difficile',
    name: 'Clostridioides difficile',
    category: 'bacterie',
    gramGroup: 'gram-positif',
    morphology: 'Bacille anaérobie',
    gram: 'Bacilles à Gram positif',
    catalase: 'Négatif',
    oxidase: 'Négatif',
    typicalInfections: ['Colite associée aux antibiotiques']
  },
  {
    id: 'e-coli',
    name: 'Escherichia coli',
    category: 'bacterie',
    gramGroup: 'gram-negatif',
    morphology: 'Bacille',
    gram: 'Bacilles à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Négatif',
    typicalInfections: ['Infections urinaires', 'Bactériémies d’origine digestive']
  },
  {
    id: 'haemophilus-influenzae',
    name: 'Haemophilus influenzae',
    category: 'bacterie',
    gramGroup: 'gram-negatif',
    morphology: 'Coccobacille',
    gram: 'Coccobacilles à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Positif',
    typicalInfections: ['Pneumonie', 'Meningite', 'Infections ORL']
  },
  {
    id: 'helicobacter-pylori',
    name: 'Helicobacter pylori',
    category: 'bacterie',
    gramGroup: 'gram-negatif',
    morphology: 'Bacille courbé',
    gram: 'Bacilles courbés à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Positif',
    typicalInfections: ['Gastrite', 'Ulcère gastroduodénal']
  },
  {
    id: 'legionella-pneumophila',
    name: 'Legionella pneumophila',
    category: 'bacterie',
    gramGroup: 'gram-negatif',
    morphology: 'Bacille',
    gram: 'Bacilles à Gram négatif, coloration difficile',
    catalase: 'Positif',
    oxidase: 'Positif',
    typicalInfections: ['Légionellose', 'Pneumonie']
  },
  {
    id: 'listeria-monocytogenes',
    name: 'Listeria monocytogenes',
    category: 'bacterie',
    gramGroup: 'gram-positif',
    morphology: 'Bacille',
    gram: 'Bacilles à Gram positif',
    catalase: 'Positif',
    oxidase: 'Négatif',
    typicalInfections: ['Meningite', 'Listériose gravidique']
  },
  {
    id: 'mycobacterium-tuberculosis',
    name: 'Mycobacterium tuberculosis',
    category: 'bacterie',
    gramGroup: 'autre',
    morphology: 'Bacille BAAR',
    gram: 'Non coloré classiquement ; BAAR à Ziehl-Neelsen ou auramine',
    catalase: 'Positif',
    oxidase: 'Négatif',
    typicalInfections: ['Tuberculose pulmonaire', 'Tuberculose extrapulmonaire', 'Tuberculose miliaire']
  },
  {
    id: 'neisseria-gonorrhoeae',
    name: 'Neisseria gonorrhoeae',
    category: 'bacterie',
    gramGroup: 'gram-negatif',
    morphology: 'Diplocoques',
    gram: 'Diplocoques à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Positif',
    typicalInfections: ['Urétrite', 'Cervicite'],
    habitat: 'Muqueuses urogénitales, rectales et oropharyngées ; pathogène humain.',
    transmission: 'Voie sexuelle et transmission mère-enfant lors de l’accouchement.',
    culture: 'Culture sur milieu sélectif enrichi, avec antibiogramme en cas d’échec ou de résistance suspectée.',
    diagnostic: 'NAAT urinaire ou génital en première intention ; Gram et culture sur prélèvement génital.'
  },
  {
    id: 'neisseria-meningitidis',
    name: 'Neisseria meningitidis',
    category: 'bacterie',
    gramGroup: 'gram-negatif',
    morphology: 'Diplocoques',
    gram: 'Diplocoques à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Positif',
    typicalInfections: ['Meningite', 'Méningococcémie']
  },
  {
    id: 'pseudomonas-aeruginosa',
    name: 'Pseudomonas aeruginosa',
    category: 'bacterie',
    gramGroup: 'gram-negatif',
    morphology: 'Bacille',
    gram: 'Bacilles à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Positif',
    typicalInfections: ['Infections nosocomiales', 'Infections pulmonaires']
  },
  {
    id: 'salmonella-spp',
    name: 'Salmonella spp',
    category: 'bacterie',
    gramGroup: 'gram-negatif',
    morphology: 'Bacille',
    gram: 'Bacilles à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Négatif',
    typicalInfections: ['Gastro-entérite', 'Bactériémie']
  },
  {
    id: 'shigella-spp',
    name: 'Shigella spp',
    category: 'bacterie',
    gramGroup: 'gram-negatif',
    morphology: 'Bacille',
    gram: 'Bacilles à Gram négatif',
    catalase: 'Positif',
    oxidase: 'Négatif',
    typicalInfections: ['Dysenterie']
  },
  {
    id: 'staphylococcus-aureus',
    name: 'Staphylococcus aureus',
    category: 'bacterie',
    gramGroup: 'gram-positif',
    morphology: 'Cocci en amas',
    gram: 'Cocci à Gram positif en amas',
    catalase: 'Positif',
    oxidase: 'Négatif',
    typicalInfections: ['Endocardite', 'Bactériémie', 'Infections cutanées']
  },
  {
    id: 'streptococcus-agalactiae',
    name: 'Streptococcus agalactiae',
    category: 'bacterie',
    gramGroup: 'gram-positif',
    morphology: 'Cocci en chaînettes',
    gram: 'Cocci à Gram positif en chaînettes',
    catalase: 'Négatif',
    oxidase: 'Négatif',
    typicalInfections: ['Sepsis néonatal', 'Infections du post-partum']
  },
  {
    id: 'streptococcus-pneumoniae',
    name: 'Streptococcus pneumoniae',
    category: 'bacterie',
    gramGroup: 'gram-positif',
    morphology: 'Diplocoques',
    gram: 'Diplocoques à Gram positif',
    catalase: 'Négatif',
    oxidase: 'Négatif',
    typicalInfections: ['Pneumonie', 'Meningite']
  },
  {
    id: 'streptococcus-pyogenes',
    name: 'Streptococcus pyogenes',
    category: 'bacterie',
    gramGroup: 'gram-positif',
    morphology: 'Cocci en chaînettes',
    gram: 'Cocci à Gram positif en chaînettes',
    catalase: 'Négatif',
    oxidase: 'Négatif',
    typicalInfections: ['Angine', 'Infections cutanées']
  },
  {
    id: 'treponema-pallidum',
    name: 'Treponema pallidum',
    category: 'bacterie',
    gramGroup: 'autre',
    morphology: 'Spirochète',
    gram: 'Non visible classiquement à la coloration de Gram',
    catalase: 'Non applicable',
    oxidase: 'Non applicable',
    typicalInfections: ['Syphilis'],
    habitat: 'Pathogène humain exclusif.',
    transmission: 'Voie sexuelle, transplacentaire et, plus rarement, par le sang.',
    culture: 'Ne se cultive pas en routine dans les laboratoires courants.',
    diagnostic: 'VDRL/RPR (non tréponémique) et TPHA/FTA-ABS/EIA (tréponémique), à interpréter ensemble.'
  }
];

export function getMicroorganism(id) {
  return microorganisms.find((microorganism) => microorganism.id === id);
}

export function microorganismGramResult(microorganismId) {
  const microorganism = getMicroorganism(microorganismId);
  if (!microorganism) throw new Error(`Microorganisme inconnu : ${microorganismId}`);
  return `Coloration de Gram : ${microorganism.gram}.`;
}

export function microorganismCultureResult(microorganismId) {
  const microorganism = getMicroorganism(microorganismId);
  if (!microorganism) throw new Error(`Microorganisme inconnu : ${microorganismId}`);
  if (['chlamydia-trachomatis', 'treponema-pallidum'].includes(microorganismId)) {
    return `${microorganism.name} : ${microorganism.culture}`;
  }
  return `Culture positive à ${microorganism.name}. ${microorganism.gram}. Catalase : ${microorganism.catalase.toLowerCase()}, oxydase : ${microorganism.oxidase.toLowerCase()}.`;
}
