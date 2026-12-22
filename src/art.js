const svgStart = '<svg viewBox="0 0 160 160" shape-rendering="crispEdges" role="img" aria-hidden="true">';

export function patientArt(mood = 'stable', sex = 'female', skin = 'light') {
  const skinColors = {
    light: '#f2b8a0',
    medium: '#c98e6b',
    dark: '#8d5a3b'
  };
  const skinColor = skinColors[skin] || skinColors.light;
  const hairColor = sex === 'male' ? '#2b1b17' : '#3b2314';
  const shirtColor = sex === 'male' ? '#65d8ff' : '#ff5ca8';
  const hair = sex === 'male'
    ? `<rect x="48" y="16" width="64" height="12" fill="${hairColor}"/><rect x="48" y="28" width="64" height="16" fill="${hairColor}"/><rect x="48" y="28" width="8" height="24" fill="${hairColor}"/><rect x="104" y="28" width="8" height="24" fill="${hairColor}"/>`
    : `<rect x="48" y="16" width="64" height="12" fill="${hairColor}"/><rect x="40" y="28" width="80" height="52" fill="${hairColor}"/><rect x="32" y="48" width="16" height="64" fill="${hairColor}"/><rect x="112" y="48" width="16" height="64" fill="${hairColor}"/><rect x="52" y="28" width="56" height="12" fill="#5a3526"/>`;
  const mouth = mood === 'ameliore'
    ? '<rect x="70" y="82" width="20" height="4" fill="#7a2d4d"/><rect x="74" y="86" width="12" height="4" fill="#7a2d4d"/>'
    : mood === 'aggrave'
      ? '<rect x="70" y="88" width="20" height="4" fill="#7a2d4d"/><rect x="74" y="84" width="12" height="4" fill="#7a2d4d"/>'
      : '<rect x="70" y="86" width="20" height="4" fill="#7a2d4d"/>';
  const sweat = mood === 'aggrave'
    ? '<rect x="112" y="52" width="8" height="12" fill="#65d8ff"/><rect x="116" y="64" width="4" height="4" fill="#65d8ff"/>'
    : '';
  return `${svgStart}
    ${hair}
    <rect x="48" y="36" width="64" height="48" fill="${skinColor}"/>
    <rect x="56" y="52" width="8" height="8" fill="#17233f"/>
    <rect x="96" y="52" width="8" height="8" fill="#17233f"/>
    <rect x="60" y="44" width="12" height="4" fill="${hairColor}"/>
    <rect x="88" y="44" width="12" height="4" fill="${hairColor}"/>
    ${mouth}
    ${sweat}
    <rect x="48" y="88" width="64" height="44" fill="${shirtColor}"/>
    <rect x="32" y="92" width="16" height="40" fill="${skinColor}"/>
    <rect x="112" y="92" width="16" height="40" fill="${skinColor}"/>
    <rect x="56" y="132" width="20" height="20" fill="#17233f"/>
    <rect x="84" y="132" width="20" height="20" fill="#17233f"/>
    <rect x="48" y="148" width="32" height="8" fill="#0b1026"/>
    <rect x="80" y="148" width="32" height="8" fill="#0b1026"/>
  </svg>`;
}

export function doctorArt() {
  return `${svgStart}
    <rect x="48" y="16" width="64" height="12" fill="#2b1b17"/>
    <rect x="48" y="28" width="64" height="16" fill="#2b1b17"/>
    <rect x="48" y="36" width="64" height="48" fill="#f2b8a0"/>
    <rect x="56" y="52" width="8" height="8" fill="#17233f"/>
    <rect x="96" y="52" width="8" height="8" fill="#17233f"/>
    <rect x="70" y="82" width="20" height="4" fill="#7a2d4d"/>
    <rect x="40" y="88" width="80" height="52" fill="#f7f3e8"/>
    <rect x="72" y="88" width="16" height="52" fill="#65d8ff"/>
    <rect x="32" y="92" width="16" height="40" fill="#f2b8a0"/>
    <rect x="112" y="92" width="16" height="40" fill="#f2b8a0"/>
    <rect x="48" y="132" width="20" height="20" fill="#17233f"/>
    <rect x="92" y="132" width="20" height="20" fill="#17233f"/>
    <rect x="104" y="100" width="8" height="24" fill="#17233f"/>
    <rect x="96" y="120" width="24" height="8" fill="#17233f"/>
    <rect x="96" y="120" width="8" height="16" fill="#65d8ff"/>
  </svg>`;
}

export function microscopeArt() {
  return `${svgStart}
    <rect x="36" y="136" width="88" height="16" fill="#17233f"/>
    <rect x="48" y="120" width="64" height="16" fill="#65d8ff"/>
    <rect x="92" y="48" width="16" height="80" fill="#8d6bff"/>
    <rect x="76" y="32" width="48" height="16" fill="#8d6bff"/>
    <rect x="68" y="48" width="16" height="40" fill="#b7a5ff"/>
    <rect x="60" y="80" width="32" height="12" fill="#ff5ca8"/>
    <rect x="52" y="104" width="48" height="8" fill="#f7f3e8"/>
    <rect x="72" y="92" width="8" height="12" fill="#65d8ff"/>
    <rect x="24" y="112" width="24" height="8" fill="#f7f3e8"/>
  </svg>`;
}

export function pcrArt() {
  return `${svgStart}
    <rect x="24" y="48" width="112" height="80" fill="#17233f"/>
    <rect x="32" y="56" width="96" height="64" fill="#2d3b67"/>
    <rect x="44" y="68" width="48" height="24" fill="#65ff9a"/>
    <rect x="52" y="76" width="32" height="4" fill="#17233f"/>
    <rect x="52" y="84" width="20" height="4" fill="#17233f"/>
    <rect x="104" y="68" width="16" height="16" fill="#ff5ca8"/>
    <rect x="104" y="92" width="16" height="16" fill="#65d8ff"/>
    <rect x="40" y="128" width="16" height="20" fill="#f7f3e8"/>
    <rect x="64" y="128" width="16" height="20" fill="#f7f3e8"/>
    <rect x="88" y="128" width="16" height="20" fill="#f7f3e8"/>
    <rect x="44" y="136" width="8" height="12" fill="#ff5ca8"/>
    <rect x="68" y="136" width="8" height="12" fill="#65d8ff"/>
    <rect x="92" y="136" width="8" height="12" fill="#8d6bff"/>
  </svg>`;
}

export function medicineBoxArt() {
  return `${svgStart}
    <rect x="32" y="48" width="96" height="88" fill="#f7f3e8"/>
    <rect x="32" y="48" width="96" height="16" fill="#ff5ca8"/>
    <rect x="72" y="76" width="16" height="48" fill="#ff5ca8"/>
    <rect x="56" y="92" width="48" height="16" fill="#ff5ca8"/>
    <rect x="40" y="136" width="24" height="12" fill="#65d8ff"/>
    <rect x="72" y="136" width="24" height="12" fill="#8d6bff"/>
    <rect x="104" y="136" width="24" height="12" fill="#65ff9a"/>
  </svg>`;
}

export function cabinetArt() {
  return `${svgStart}
    <rect x="24" y="16" width="112" height="128" fill="#17233f"/>
    <rect x="32" y="24" width="96" height="112" fill="#2d3b67"/>
    <rect x="40" y="32" width="80" height="24" fill="#65d8ff"/>
    <rect x="40" y="64" width="80" height="24" fill="#ff5ca8"/>
    <rect x="40" y="96" width="80" height="24" fill="#65ff9a"/>
    <rect x="72" y="40" width="16" height="4" fill="#17233f"/>
    <rect x="72" y="72" width="16" height="4" fill="#17233f"/>
    <rect x="72" y="104" width="16" height="4" fill="#17233f"/>
  </svg>`;
}
