// Painted SVG figures for CINDERWAKE: a lantern pilgrim, twelve foe
// silhouettes (hooded, hound, imp, armour, lurker, winged) recoloured per
// archetype, and the ashen-stair arena they fight on. No image files.

const eyes = (x, y, c, gap = 11) =>
  `<circle cx="${x - gap}" cy="${y}" r="4.5" fill="${c}"/><circle cx="${x + gap}" cy="${y}" r="4.5" fill="${c}"/>
   <circle cx="${x - gap}" cy="${y}" r="10" fill="${c}" opacity=".25"/><circle cx="${x + gap}" cy="${y}" r="10" fill="${c}" opacity=".25"/>`;

function hooded(c, boss) {
  return `
  <path d="M100 8 L128 34 L142 88 L154 162 L122 150 L104 164 L84 150 L58 164 L48 92 L66 36 Z" fill="#1c1024"/>
  <path d="M100 8 L128 34 L142 88 L154 162 L122 150 L104 164 L100 60 Z" fill="${c}" opacity=".38"/>
  <path d="M64 52 Q100 2 138 52 Q132 92 100 96 Q68 92 64 52Z" fill="#2c1836"/>
  <path d="M76 54 Q100 24 126 54 Q122 86 100 90 Q79 86 76 54Z" fill="#07040c"/>
  ${eyes(100, 60, c)}
  <path d="M88 80 Q100 88 114 78" stroke="${c}" stroke-width="3" fill="none"/>
  ${boss ? `<path d="M66 26 L76 2 L92 20 L102 0 L114 20 L130 4 L136 30 L100 38Z" fill="#ffd23c" stroke="#8a5a1e" stroke-width="3"/>`
    : `<path d="M70 30 Q48 12 40 26 Q58 30 64 46Z M132 30 Q154 10 162 26 Q144 30 138 46Z" fill="${c}"/>`}
  <path d="M58 86 Q24 104 18 138 L42 132 Q50 108 70 100Z M142 86 Q172 98 180 126 L156 128 Q148 104 132 98Z" fill="#241330"/>
  <rect x="166" y="34" width="7" height="128" rx="3" fill="#6a4214" transform="rotate(6 170 100)"/>
  <circle cx="178" cy="28" r="17" fill="${c}"/><circle cx="178" cy="28" r="27" fill="${c}" opacity=".25"/>
  <circle cx="172" cy="22" r="6" fill="#fff2d8"/>
  <path d="M82 104 L100 96 L118 104 L112 148 L100 138 L88 148Z" fill="${c}" opacity=".8"/>
  <circle cx="100" cy="116" r="8" fill="#ffd23c"/>
  <path d="M60 130 Q100 118 142 130" stroke="${c}" stroke-width="4" fill="none" opacity=".7"/>`;
}

function hound(c) {
  return `
  <path d="M18 58 Q2 26 24 12 Q30 38 48 48Z" fill="${c}"/>
  <path d="M34 66 Q70 38 122 48 L158 34 L190 52 L172 72 L146 72 Q150 104 118 112 L54 112 Q28 96 34 66Z" fill="#7a4520"/>
  <path d="M34 66 Q70 38 122 48 L128 72 Q76 62 44 86Z" fill="${c}" opacity=".55"/>
  <path d="M126 50 L118 14 L146 34 L158 10 L166 42Z" fill="#4a2a12"/>
  <path d="M150 38 L196 50 L182 66 L196 74 L158 82 L136 62Z" fill="#8a5528"/>
  <path d="M168 66 L176 80 L184 66 L190 78" stroke="#fff2d8" stroke-width="4" fill="none"/>
  ${eyes(154, 52, '#ff4a2a', 8)}
  <path d="M52 106 L44 162 L66 162 L72 116 M96 112 L92 162 L114 162 L118 114 M136 104 L148 162 L168 158 L154 100" fill="#4a2a12"/>
  <path d="M58 48 Q48 20 66 8 Q70 30 84 40 Q82 14 100 6 Q100 32 112 44" fill="#ff6a1e"/>
  <path d="M66 44 Q64 26 76 18 Q78 34 88 40" fill="#ffd23c"/>
  <path d="M126 70 Q138 92 128 112" stroke="${c}" stroke-width="7" fill="none"/>
  <circle cx="130" cy="92" r="7" fill="#ffd23c"/>`;
}

function imp(c) {
  return `
  <path d="M78 62 Q24 6 6 34 Q34 44 22 72 Q52 66 74 92Z M124 62 Q178 4 196 34 Q168 44 182 74 Q150 66 128 92Z" fill="#33102a"/>
  <path d="M78 62 Q24 6 6 34 Q40 40 74 76Z M124 62 Q178 4 196 34 Q162 40 128 76Z" fill="${c}" opacity=".45"/>
  <ellipse cx="100" cy="108" rx="38" ry="48" fill="#3a1408"/>
  <circle cx="100" cy="52" r="34" fill="#4a1c0a"/>
  <path d="M74 34 Q52 4 38 12 Q58 24 64 46Z M128 34 Q150 2 164 12 Q144 24 138 46Z" fill="${c}"/>
  ${eyes(100, 50, '#ffd23c', 13)}
  <path d="M78 72 Q100 88 124 70 L116 84 L104 74 L94 86 L86 74Z" fill="#fff2d8"/>
  <path d="M66 96 Q30 110 24 142 L48 140 Q56 118 76 112Z M136 96 Q170 108 178 138 L154 140 Q146 116 126 110Z" fill="#3a1408"/>
  <path d="M84 148 L76 168 L96 168 L100 152 L108 168 L128 166 L116 146Z" fill="#241006"/>
  <circle cx="100" cy="112" r="15" fill="#ff6a1e"/><circle cx="100" cy="112" r="24" fill="#ff6a1e" opacity=".25"/>`;
}

function armour(c) {
  return `
  <path d="M58 58 L42 160 L84 160 L92 116 L108 116 L118 160 L160 160 L146 56 Q100 34 58 58Z" fill="#2c2418"/>
  <path d="M58 58 Q100 34 146 56 L138 104 L66 104Z" fill="#55452c"/>
  <path d="M66 60 L100 48 L100 104 L66 104Z" fill="${c}" opacity=".35"/>
  <circle cx="48" cy="58" r="27" fill="#6a5836"/><circle cx="154" cy="58" r="27" fill="#6a5836"/>
  <path d="M72 44 L78 8 L100 2 L124 10 L130 46 L112 58 L88 58Z" fill="#77643e"/>
  <path d="M78 34 L124 34 L118 48 L84 48Z" fill="#0a0703"/>
  ${eyes(101, 40, c, 12)}
  <path d="M100 2 Q128 -6 146 8 Q120 12 108 22Z" fill="#ff4a2a"/>
  <path d="M30 78 L74 70 L70 146 L48 162 L28 140Z" fill="#3d2f1a" stroke="${c}" stroke-width="5"/>
  <circle cx="50" cy="108" r="15" fill="${c}"/>
  <path d="M150 82 L196 22 L202 30 L164 96Z" fill="#d8e2ea"/>
  <rect x="142" y="88" width="34" height="8" rx="4" fill="#ffd23c" transform="rotate(-48 158 92)"/>
  <path d="M74 118 L132 118 M78 138 L128 138" stroke="${c}" stroke-width="5"/>
  <circle cx="100" cy="82" r="12" fill="#ff6a1e"/>`;
}

function lurker(c) {
  return `
  <path d="M30 164 Q10 110 42 92 Q22 130 52 150 M66 166 Q52 118 76 104 M132 166 Q150 116 126 102 M172 162 Q196 108 160 90 Q184 128 150 150" stroke="#12384a" stroke-width="17" fill="none" stroke-linecap="round"/>
  <ellipse cx="100" cy="84" rx="58" ry="66" fill="#12384a"/>
  <ellipse cx="100" cy="72" rx="58" ry="56" fill="${c}" opacity=".32"/>
  <circle cx="100" cy="62" r="27" fill="#eaf7ff"/><circle cx="100" cy="62" r="15" fill="#07131c"/>
  <circle cx="106" cy="55" r="5" fill="${c}"/>
  <path d="M66 116 Q100 142 136 114 L126 132 L112 120 L100 136 L88 120 L76 132Z" fill="#dff4ff"/>
  <path d="M48 44 Q28 12 8 22 Q34 34 40 58Z M152 44 Q174 10 194 22 Q168 34 160 58Z" fill="${c}"/>
  ${[48, 76, 124, 152].map(x => `<circle cx="${x}" cy="146" r="6" fill="${c}"/>`).join('')}`;
}

function winged(c) {
  return `
  <path d="M88 70 Q20 0 4 30 Q34 48 14 82 Q52 82 36 118 Q72 104 90 122Z M114 70 Q182 0 198 30 Q168 48 188 82 Q150 82 166 118 Q130 104 112 122Z" fill="#2c2438"/>
  <path d="M88 70 Q30 14 12 34 Q52 52 86 96Z M114 70 Q172 14 190 34 Q150 52 116 96Z" fill="${c}" opacity=".5"/>
  <circle cx="42" cy="62" r="13" fill="${c}"/><circle cx="160" cy="62" r="13" fill="${c}"/>
  <circle cx="42" cy="62" r="6" fill="#140c1c"/><circle cx="160" cy="62" r="6" fill="#140c1c"/>
  <path d="M100 34 L126 72 L118 164 L100 148 L82 164 L74 72Z" fill="#1e1628"/>
  <circle cx="100" cy="48" r="24" fill="#e8e0ff"/>
  ${eyes(100, 48, '#241330', 9)}
  <path d="M86 30 Q66 2 48 8 M114 30 Q136 0 154 8" stroke="${c}" stroke-width="5" fill="none"/>
  <path d="M84 92 L116 92 M82 116 L118 116 M86 140 L114 140" stroke="${c}" stroke-width="5"/>`;
}

export function foeSprite(foe, cls = 'sprite') {
  const n = foe.name.toLowerCase();
  const body = n.includes('hound') ? hound(foe.color)
    : n.includes('imp') ? imp(foe.color)
    : n.includes('golem') || n.includes('knight') || n.includes('brute') ? armour(foe.color)
    : n.includes('lurker') ? lurker(foe.color)
    : n.includes('moth') || n.includes('sprite') ? winged(foe.color)
    : hooded(foe.color, !!foe.boss);
  return `<svg class="${cls}" viewBox="0 0 202 172" aria-hidden="true">
    <ellipse cx="101" cy="166" rx="76" ry="8" fill="#000" opacity=".55"/>${body}</svg>`;
}

export function heroSprite(hero, cls = 'sprite herosprite') {
  const c = hero.color || '#ffb03c';
  return `<svg class="${cls}" viewBox="0 0 202 172" aria-hidden="true">
    <ellipse cx="96" cy="166" rx="70" ry="8" fill="#000" opacity=".55"/>
    <path d="M92 18 L122 44 L136 164 L104 152 L82 166 L58 152 L44 164 L58 52Z" fill="#14333a"/>
    <path d="M92 18 L122 44 L136 164 L104 152 L92 70Z" fill="#1e5a63"/>
    <path d="M58 52 Q92 8 126 52 Q120 84 92 88 Q64 84 58 52Z" fill="#0d2228"/>
    <circle cx="92" cy="56" r="21" fill="#e8b98a"/>
    <path d="M70 48 Q92 24 114 48 Q100 38 92 44 Q80 36 70 48Z" fill="#2a160b"/>
    ${eyes(92, 57, '#241006', 8)}
    <path d="M64 82 Q92 68 128 84 L146 66 L150 92 L122 102 Q90 92 62 100Z" fill="#ff6a1e"/>
    <path d="M76 98 L92 92 L108 98 L102 150 L92 140 L82 150Z" fill="#f3e6cf"/>
    <rect x="70" y="116" width="46" height="9" fill="#6a4214"/>
    <circle cx="93" cy="120" r="8" fill="#ffd23c"/>
    <rect x="150" y="22" width="7" height="142" rx="3" fill="#6a4214" transform="rotate(5 154 96)"/>
    <path d="M138 18 L176 18 L182 58 L157 72 L132 58Z" fill="#2a1808" stroke="#ffd23c" stroke-width="4"/>
    <circle cx="157" cy="42" r="15" fill="#ffb03c"/><circle cx="157" cy="42" r="30" fill="#ff8a2a" opacity=".3"/>
    <path d="M157 26 Q170 42 157 58 Q144 42 157 26Z" fill="#fff2d8"/>
    <path d="M118 92 Q140 84 150 66 L162 78 Q146 104 122 108Z" fill="#14333a"/>
    <g transform="rotate(-14 34 92)"><rect x="16" y="68" width="36" height="50" rx="5" fill="#f7ead0" stroke="${c}" stroke-width="4"/><path d="M34 80 L44 93 L34 106 L24 93Z" fill="#ff6a1e"/></g>
    <g transform="rotate(12 48 58)"><rect x="32" y="36" width="32" height="44" rx="5" fill="#e6d8ff" stroke="#c86aff" stroke-width="4"/><circle cx="48" cy="58" r="9" fill="#c86aff"/></g>
  </svg>`;
}

// The arena itself: broken arches, a huge ember moon, the stair climbing
// away behind the foes, braziers and drifting cinders.
export function arenaBackdrop() {
  const cinders = Array.from({ length: 42 }, (_, i) =>
    `<circle cx="${(i * 173) % 1000}" cy="${18 + (i * 67) % 190}" r="${1.6 + i % 3}" fill="${i % 3 ? '#ffb03c' : '#ff6a1e'}" opacity="${.35 + (i % 5) / 8}"/>`).join('');
  const steps = Array.from({ length: 7 }, (_, i) =>
    `<rect x="${360 + i * 34}" y="${196 - i * 17}" width="${300 - i * 34}" height="13" fill="#${i % 2 ? '3a2412' : '2c1a0d'}"/>`).join('');
  const arch = x => `<path d="M${x} 220 L${x} 74 Q${x + 55} 8 ${x + 110} 74 L${x + 110} 220 L${x + 84} 220 L${x + 84} 86 Q${x + 55} 40 ${x + 26} 86 L${x + 26} 220Z" fill="#241207"/>`;
  const brazier = x => `<path d="M${x} 220 L${x + 12} 178 L${x + 24} 220Z" fill="#170c04"/>
    <ellipse cx="${x + 12}" cy="176" rx="30" ry="9" fill="#4a2808"/>
    <path d="M${x + 12} 128 Q${x + 38} 156 ${x + 26} 178 Q${x + 12} 166 ${x - 2} 178 Q${x - 14} 152 ${x + 12} 128Z" fill="#ff6a1e"/>
    <path d="M${x + 12} 146 Q${x + 26} 162 ${x + 12} 176 Q${x} 162 ${x + 12} 146Z" fill="#ffd23c"/>`;
  return `<svg class="arena-bg" viewBox="0 0 1000 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="1000" height="240" fill="#2a1208"/>
    <rect width="1000" height="150" fill="#401a10"/>
    <circle cx="500" cy="92" r="86" fill="#ff8a2a" opacity=".28"/>
    <circle cx="500" cy="92" r="64" fill="#ffb03c"/>
    <circle cx="476" cy="72" r="13" fill="#e88a24"/><circle cx="528" cy="108" r="17" fill="#e88a24"/>
    <circle cx="510" cy="58" r="8" fill="#e88a24"/>
    <path d="M0 168 L150 112 L300 158 L430 118 L590 160 L730 108 L880 154 L1000 120 L1000 240 L0 240Z" fill="#1d0d05"/>
    ${arch(28)}${arch(196)}${arch(694)}${arch(862)}${steps}
    <rect y="208" width="1000" height="32" fill="#170b04"/>
    <path d="M0 214 L1000 206 L1000 214 L0 224Z" fill="#5a3410"/>
    ${brazier(318)}${brazier(656)}${cinders}
  </svg>`;
}
