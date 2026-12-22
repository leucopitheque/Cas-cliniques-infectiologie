export const samples = [
  { id: 'sang', label: 'Sang', description: 'Prélèvement sanguin', icon: 'blood' },
  { id: 'urines', label: 'Urines', description: 'Urines', icon: 'urines' },
  { id: 'crachat', label: 'Crachat', description: 'Expectoration', icon: 'crachat' },
  { id: 'ecouvillon-nasopharyngé', label: 'Écouvillon naso-pharyngé', description: 'Prélèvement naso-pharyngé', icon: 'swab' },
  { id: 'endo-cervical', label: 'Prélèvement endo-cervical', description: 'Prélèvement endo-cervical', icon: 'cervical' },
  { id: 'lcr', label: 'Liquide céphalo-rachidien', description: 'Liquide céphalo-rachidien', icon: 'lcr' }
];

export function getSample(id) {
  return samples.find((sample) => sample.id === id);
}
