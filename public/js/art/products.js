/**
 * Hand-crafted 2D thick-outlined, flat cel-shaded SVG product illustrations
 * inspired by cozy top-down indie packing games.
 * Every SVG is keyed strictly by allowlisted catalogId (never user input).
 */

const INK = '#261e18';
const S = `stroke="${INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"`;
const S2 = `stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;

function wrap(vb, inner) {
  return `<svg viewBox="${vb}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}

const ART = {
  // === PLUSH & TOYS ===
  teddy_bear: wrap('0 0 120 180', `
    <circle cx="30" cy="36" r="16" fill="#b97745" ${S}/><circle cx="30" cy="36" r="8" fill="#e8b88a"/>
    <circle cx="90" cy="36" r="16" fill="#b97745" ${S}/><circle cx="90" cy="36" r="8" fill="#e8b88a"/>
    <ellipse cx="22" cy="108" rx="14" ry="24" transform="rotate(18 22 108)" fill="#a86839" ${S}/>
    <ellipse cx="98" cy="108" rx="14" ry="24" transform="rotate(-18 98 108)" fill="#a86839" ${S}/>
    <ellipse cx="38" cy="154" rx="18" ry="20" fill="#a86839" ${S}/><ellipse cx="38" cy="157" rx="10" ry="11" fill="#e8b88a"/>
    <ellipse cx="82" cy="154" rx="18" ry="20" fill="#a86839" ${S}/><ellipse cx="82" cy="157" rx="10" ry="11" fill="#e8b88a"/>
    <ellipse cx="60" cy="118" rx="34" ry="38" fill="#c78550" ${S}/>
    <ellipse cx="60" cy="122" rx="20" ry="24" fill="#f0c79e"/>
    <circle cx="60" cy="58" r="32" fill="#c78550" ${S}/>
    <ellipse cx="60" cy="68" rx="16" ry="12" fill="#f0c79e" ${S2}/>
    <ellipse cx="60" cy="63" rx="7" ry="5" fill="#3a2618"/>
    <path d="M55 72 Q60 77 65 72" fill="none" ${S2}/>
    <circle cx="47" cy="52" r="4" fill="${INK}"/><circle cx="45.8" cy="50.5" r="1.4" fill="#fff"/>
    <circle cx="73" cy="52" r="4" fill="${INK}"/><circle cx="71.8" cy="50.5" r="1.4" fill="#fff"/>
    <path d="M44 88 L60 95 L76 88 L72 99 L60 96 L48 99 Z" fill="#e0454c" ${S2}/>
    <circle cx="60" cy="95" r="4.5" fill="#ff747a" ${S2}/>
  `),

  plush_rabbit: wrap('0 0 120 180', `
    <ellipse cx="42" cy="36" rx="12" ry="30" transform="rotate(-10 42 36)" fill="#f3eef7" ${S}/>
    <ellipse cx="42" cy="38" rx="6" ry="20" transform="rotate(-10 42 38)" fill="#f8b4c8"/>
    <ellipse cx="78" cy="36" rx="12" ry="30" transform="rotate(10 78 36)" fill="#f3eef7" ${S}/>
    <ellipse cx="78" cy="38" rx="6" ry="20" transform="rotate(10 78 38)" fill="#f8b4c8"/>
    <ellipse cx="26" cy="122" rx="12" ry="20" transform="rotate(20 26 122)" fill="#e7dfef" ${S}/>
    <ellipse cx="94" cy="122" rx="12" ry="20" transform="rotate(-20 94 122)" fill="#e7dfef" ${S}/>
    <ellipse cx="42" cy="158" rx="16" ry="15" fill="#e7dfef" ${S}/><circle cx="42" cy="160" r="7" fill="#f8b4c8"/>
    <ellipse cx="78" cy="158" rx="16" ry="15" fill="#e7dfef" ${S}/><circle cx="78" cy="160" r="7" fill="#f8b4c8"/>
    <ellipse cx="60" cy="128" rx="30" ry="30" fill="#f7f3fb" ${S}/>
    <ellipse cx="60" cy="130" rx="16" ry="18" fill="#fde2eb"/>
    <circle cx="60" cy="78" r="29" fill="#f7f3fb" ${S}/>
    <circle cx="48" cy="74" r="3.8" fill="${INK}"/><circle cx="72" cy="74" r="3.8" fill="${INK}"/>
    <circle cx="41" cy="83" r="5" fill="#f8b4c8" opacity="0.7"/><circle cx="79" cy="83" r="5" fill="#f8b4c8" opacity="0.7"/>
    <polygon points="56,80 64,80 60,86" fill="#ec6c92" ${S2}/>
    <path d="M54 90 Q60 95 66 90" fill="none" ${S2}/>
  `),

  plush_cat: wrap('0 0 120 120', `
    <polygon points="24,42 30,14 52,32" fill="#f39c4b" ${S}/><polygon points="29,37 33,21 45,32" fill="#ffd2c2"/>
    <polygon points="96,42 90,14 68,32" fill="#f39c4b" ${S}/><polygon points="91,37 87,21 75,32" fill="#ffd2c2"/>
    <ellipse cx="60" cy="68" rx="42" ry="38" fill="#f6a95b" ${S}/>
    <path d="M60 30 L56 44 M50 32 L48 42 M70 32 L72 42" stroke="#c86b24" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="60" cy="84" rx="22" ry="14" fill="#fff0d9"/>
    <circle cx="44" cy="64" r="4.5" fill="${INK}"/><circle cx="76" cy="64" r="4.5" fill="${INK}"/>
    <circle cx="42.5" cy="62.5" r="1.5" fill="#fff"/><circle cx="74.5" cy="62.5" r="1.5" fill="#fff"/>
    <polygon points="56,70 64,70 60,75" fill="#e86f7c"/>
    <path d="M16 70 L32 72 M18 79 L32 78 M104 70 L88 72 M102 79 L88 78" ${S2}/>
  `),

  toy_car: wrap('0 0 180 120', `
    <rect x="26" y="12" width="32" height="18" rx="6" fill="#323846" ${S}/>
    <rect x="122" y="12" width="32" height="18" rx="6" fill="#323846" ${S}/>
    <rect x="26" y="90" width="32" height="18" rx="6" fill="#323846" ${S}/>
    <rect x="122" y="90" width="32" height="18" rx="6" fill="#323846" ${S}/>
    <rect x="14" y="24" width="152" height="72" rx="24" fill="#e54444" ${S}/>
    <rect x="20" y="52" width="140" height="16" fill="#fff4d6"/>
    <rect x="48" y="34" width="76" height="52" rx="14" fill="#63c5f7" ${S2}/>
    <rect x="64" y="40" width="42" height="40" rx="8" fill="#c72f2f" ${S2}/>
    <rect x="150" y="34" width="10" height="16" rx="3" fill="#ffe169" ${S2}/>
    <rect x="150" y="70" width="10" height="16" rx="3" fill="#ffe169" ${S2}/>
    <rect x="18" y="36" width="8" height="14" rx="2" fill="#8b1d1d"/>
    <rect x="18" y="70" width="8" height="14" rx="2" fill="#8b1d1d"/>
  `),

  blocks: wrap('0 0 120 120', `
    <rect x="12" y="12" width="46" height="46" rx="7" fill="#f5c63d" ${S}/>
    <rect x="19" y="19" width="32" height="32" rx="4" fill="#ffe07d" ${S2}/>
    <text x="35" y="43" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="24" fill="#b36200">A</text>
    <rect x="62" y="12" width="46" height="46" rx="7" fill="#46a3eb" ${S}/>
    <rect x="69" y="19" width="32" height="32" rx="4" fill="#85cbff" ${S2}/>
    <text x="85" y="43" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="24" fill="#0f4e8c">B</text>
    <rect x="37" y="62" width="46" height="46" rx="7" fill="#e6535b" ${S}/>
    <rect x="44" y="69" width="32" height="32" rx="4" fill="#ff8f95" ${S2}/>
    <text x="60" y="93" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="24" fill="#8c1520">C</text>
  `),

  doll: wrap('0 0 60 180', `
    <circle cx="30" cy="34" r="18" fill="#5e3a24" ${S}/>
    <circle cx="14" cy="30" r="8" fill="#5e3a24" ${S}/><circle cx="46" cy="30" r="8" fill="#5e3a24" ${S}/>
    <circle cx="30" cy="40" r="14" fill="#ffd4b2" ${S}/>
    <circle cx="25" cy="39" r="2" fill="${INK}"/><circle cx="35" cy="39" r="2" fill="${INK}"/>
    <path d="M26 46 Q30 49 34 46" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M16 58 L44 58 L50 132 L10 132 Z" fill="#f06aa8" ${S}/>
    <path d="M14 94 L46 94" stroke="#ffd966" stroke-width="6"/>
    <rect x="18" y="132" width="9" height="34" rx="4" fill="#ffd4b2" ${S2}/>
    <rect x="33" y="132" width="9" height="34" rx="4" fill="#ffd4b2" ${S2}/>
    <rect x="16" y="156" width="13" height="12" rx="4" fill="#3a2c44" ${S2}/>
    <rect x="31" y="156" width="13" height="12" rx="4" fill="#3a2c44" ${S2}/>
  `),

  // === CANDY & SWEETS ===
  chocolate: wrap('0 0 120 60', `
    <rect x="8" y="10" width="104" height="40" rx="6" fill="#6b3a1f" ${S}/>
    <rect x="14" y="15" width="18" height="13" rx="2" fill="#874c2b" ${S2}/>
    <rect x="34" y="15" width="18" height="13" rx="2" fill="#874c2b" ${S2}/>
    <rect x="14" y="31" width="18" height="13" rx="2" fill="#874c2b" ${S2}/>
    <rect x="34" y="31" width="18" height="13" rx="2" fill="#874c2b" ${S2}/>
    <rect x="52" y="10" width="10" height="40" fill="#dfe6ee" ${S2}/>
    <rect x="60" y="9" width="52" height="42" rx="4" fill="#d93848" ${S}/>
    <rect x="66" y="15" width="40" height="30" rx="3" fill="#f7c948"/>
    <text x="86" y="35" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="13" fill="#6b1d14">CHOC</text>
  `),

  donut: wrap('0 0 120 120', `
    <circle cx="60" cy="60" r="46" fill="#e6a75c" ${S}/>
    <path d="M22 50 C18 28 42 16 60 16 C82 16 102 30 98 52 C104 68 92 92 74 96 C62 102 42 98 30 88 C16 78 16 62 22 50 Z" fill="#ff7eb6" ${S}/>
    <circle cx="60" cy="60" r="16" fill="#e6a75c" ${S}/><circle cx="60" cy="60" r="11" fill="#3492ee" opacity="0.25"/>
    <rect x="38" y="30" width="10" height="4" rx="2" transform="rotate(28 38 30)" fill="#fff59d"/>
    <rect x="70" y="28" width="10" height="4" rx="2" transform="rotate(-24 70 28)" fill="#80deea"/>
    <rect x="82" y="54" width="10" height="4" rx="2" transform="rotate(64 82 54)" fill="#ffffff"/>
    <rect x="68" y="82" width="10" height="4" rx="2" transform="rotate(-14 68 82)" fill="#a5d6a7"/>
    <rect x="34" y="74" width="10" height="4" rx="2" transform="rotate(42 34 74)" fill="#fff59d"/>
    <rect x="28" y="48" width="10" height="4" rx="2" transform="rotate(-55 28 48)" fill="#80deea"/>
  `),

  cupcake: wrap('0 0 120 120', `
    <polygon points="28,68 92,68 82,108 38,108" fill="#52b2cf" ${S}/>
    <path d="M44 68 L48 108 M60 68 L60 108 M76 68 L72 108" stroke="#2c7a96" stroke-width="2.5"/>
    <path d="M22 68 C16 52 30 38 42 38 C46 22 74 22 78 38 C90 38 104 52 98 68 Z" fill="#fff2d6" ${S}/>
    <path d="M30 56 Q60 44 90 56" fill="none" stroke="#f0a6ca" stroke-width="6" stroke-linecap="round"/>
    <circle cx="60" cy="24" r="10" fill="#e63946" ${S}/>
    <circle cx="57" cy="21" r="3" fill="#ff9aa2"/>
    <path d="M62 14 Q70 8 74 12" fill="none" stroke="#3b7a3e" stroke-width="3" stroke-linecap="round"/>
  `),

  lollipop: wrap('0 0 60 120', `
    <rect x="26" y="54" width="8" height="58" rx="4" fill="#f8fafc" ${S}/>
    <circle cx="30" cy="34" r="24" fill="#ff6b9d" ${S}/>
    <path d="M30 34 m-2 0 a 2 2 0 1 0 4 0 a 6 6 0 1 0 -12 0 a 11 11 0 1 0 22 0 a 16 16 0 1 0 -32 0" fill="none" stroke="#fff7fb" stroke-width="5" stroke-linecap="round"/>
  `),

  candy: wrap('0 0 60 60', `
    <polygon points="6,16 20,28 6,44" fill="#4cc9f0" ${S}/>
    <polygon points="54,16 40,28 54,44" fill="#4cc9f0" ${S}/>
    <circle cx="30" cy="30" r="16" fill="#7209b7" ${S}/>
    <path d="M22 18 L38 42 M18 28 L32 44" stroke="#f72585" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="25" cy="24" r="3.5" fill="#fff" opacity="0.65"/>
  `),

  cookie_box: wrap('0 0 180 120', `
    <rect x="12" y="14" width="156" height="92" rx="16" fill="#2d66b8" ${S}/>
    <rect x="20" y="22" width="140" height="76" rx="11" fill="#4383dc" ${S2}/>
    <circle cx="56" cy="60" r="24" fill="#d99a52" ${S}/>
    <circle cx="48" cy="52" r="3.5" fill="#4a2810"/><circle cx="64" cy="54" r="3" fill="#4a2810"/><circle cx="56" cy="68" r="3.5" fill="#4a2810"/>
    <circle cx="102" cy="52" r="20" fill="#e5ae68" ${S}/>
    <circle cx="96" cy="48" r="3" fill="#4a2810"/><circle cx="109" cy="56" r="3" fill="#4a2810"/>
    <circle cx="132" cy="70" r="18" fill="#d99a52" ${S}/>
    <circle cx="128" cy="66" r="2.8" fill="#4a2810"/><circle cx="138" cy="74" r="2.8" fill="#4a2810"/>
  `),

  // === CLOTHING & FASHION ===
  winter_coat: wrap('0 0 180 180', `
    <path d="M52 24 L20 62 L38 118 L56 112 L52 160 L128 160 L124 112 L142 118 L160 62 L128 24 L108 38 L72 38 Z" fill="#2ec4c6" ${S}/>
    <path d="M62 20 C68 8 112 8 118 20 L110 42 L70 42 Z" fill="#1e8f96" ${S}/>
    <ellipse cx="90" cy="30" rx="16" ry="11" fill="#2d3c47" ${S2}/>
    <line x1="90" y1="42" x2="90" y2="160" ${S}/>
    <path d="M56 72 L124 72 M54 102 L126 102 M53 132 L127 132" stroke="#1b8e92" stroke-width="3"/>
    <rect x="60" y="110" width="20" height="22" rx="4" fill="#5ce1e3" ${S2}/>
    <rect x="100" y="110" width="20" height="22" rx="4" fill="#5ce1e3" ${S2}/>
    <circle cx="90" cy="60" r="3" fill="#ffe699"/><circle cx="90" cy="88" r="3" fill="#ffe699"/><circle cx="90" cy="118" r="3" fill="#ffe699"/>
  `),
  winter_coat_folded: wrap('0 0 120 120', `
    <rect x="12" y="16" width="96" height="88" rx="14" fill="#2ec4c6" ${S}/>
    <rect x="20" y="24" width="80" height="72" rx="10" fill="#5ce1e3" ${S2}/>
    <path d="M40 16 L60 44 L80 16" fill="#1e8f96" ${S}/>
    <line x1="20" y1="58" x2="100" y2="58" stroke="#1b8e92" stroke-width="3"/>
    <line x1="60" y1="44" x2="60" y2="96" ${S2}/>
  `),

  tshirt: wrap('0 0 180 120', `
    <path d="M48 16 L16 40 L34 68 L52 56 L52 108 L128 108 L128 56 L146 68 L164 40 L132 16 L108 16 Q90 34 72 16 Z" fill="#f78da7" ${S}/>
    <path d="M72 16 Q90 34 108 16" fill="none" stroke="#c94b6d" stroke-width="5"/>
    <circle cx="90" cy="64" r="16" fill="#ffe066" ${S2}/>
    <path d="M84 64 L90 56 L96 64 L90 72 Z" fill="#fff"/>
  `),
  tshirt_folded: wrap('0 0 120 60', `
    <rect x="10" y="8" width="100" height="44" rx="8" fill="#f78da7" ${S}/>
    <path d="M46 8 Q60 22 74 8" fill="#ffd2de" ${S2}/>
    <line x1="10" y1="30" x2="110" y2="30" stroke="#c94b6d" stroke-width="2.5" stroke-dasharray="6 4"/>
  `),

  hoodie: wrap('0 0 180 120', `
    <path d="M52 22 L18 48 L32 82 L52 70 L52 108 L128 108 L128 70 L148 82 L162 48 L128 22 Z" fill="#7c6cf0" ${S}/>
    <ellipse cx="90" cy="24" rx="24" ry="14" fill="#5e4ed1" ${S}/>
    <path d="M82 34 L80 56 M98 34 L100 56" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <path d="M68 74 L112 74 L118 98 L62 98 Z" fill="#6353d6" ${S2}/>
  `),
  hoodie_folded: wrap('0 0 120 120', `
    <rect x="14" y="18" width="92" height="84" rx="14" fill="#7c6cf0" ${S}/>
    <ellipse cx="60" cy="30" rx="22" ry="12" fill="#5e4ed1" ${S}/>
    <path d="M52 38 L50 62 M68 38 L70 62" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="30" y="70" width="60" height="18" rx="6" fill="#6353d6" ${S2}/>
  `),

  shorts: wrap('0 0 120 120', `
    <path d="M20 22 L100 22 L108 98 L68 98 L60 66 L52 98 L12 98 Z" fill="#5d8ec9" ${S}/>
    <rect x="20" y="22" width="80" height="14" fill="#4673ab" ${S2}/>
    <circle cx="60" cy="29" r="3" fill="#f5d76e"/>
    <path d="M22 44 Q38 46 38 62 M98 44 Q82 46 82 62" fill="none" stroke="#315482" stroke-width="2.5"/>
  `),
  shorts_folded: wrap('0 0 120 60', `
    <rect x="14" y="10" width="92" height="40" rx="8" fill="#5d8ec9" ${S}/>
    <rect x="14" y="10" width="92" height="11" rx="3" fill="#4673ab" ${S2}/>
    <circle cx="60" cy="15.5" r="2.8" fill="#f5d76e"/>
  `),

  skirt: wrap('0 0 120 120', `
    <rect x="30" y="20" width="60" height="14" rx="4" fill="#e06377" ${S}/>
    <polygon points="30,34 90,34 108,102 12,102" fill="#f28496" ${S}/>
    <path d="M44 34 L34 102 M60 34 L60 102 M76 34 L86 102" stroke="#c94a5e" stroke-width="2.8"/>
  `),
  skirt_folded: wrap('0 0 120 60', `
    <rect x="16" y="10" width="88" height="40" rx="8" fill="#f28496" ${S}/>
    <path d="M38 10 L38 50 M60 10 L60 50 M82 10 L82 50" stroke="#c94a5e" stroke-width="2.8"/>
  `),

  sneakers: wrap('0 0 180 120', `
    <g transform="translate(0,0)">
      <path d="M18 32 C18 16 42 12 72 14 C112 16 154 20 162 34 C166 44 152 54 128 54 L34 52 C22 50 18 42 18 32 Z" fill="#ef476f" ${S}/>
      <path d="M124 20 C146 22 160 28 162 34 C164 42 152 52 130 52 Z" fill="#fff" ${S2}/>
      <path d="M62 24 L70 42 M78 24 L86 42 M94 24 L102 42" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="40" cy="34" rx="14" ry="10" fill="#ffd1dc" ${S2}/>
    </g>
    <g transform="translate(0,56)">
      <path d="M18 32 C18 16 42 12 72 14 C112 16 154 20 162 34 C166 44 152 54 128 54 L34 52 C22 50 18 42 18 32 Z" fill="#ef476f" ${S}/>
      <path d="M124 20 C146 22 160 28 162 34 C164 42 152 52 130 52 Z" fill="#fff" ${S2}/>
      <path d="M62 24 L70 42 M78 24 L86 42 M94 24 L102 42" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="40" cy="34" rx="14" ry="10" fill="#ffd1dc" ${S2}/>
    </g>
  `),

  socks: wrap('0 0 120 60', `
    <path d="M14 14 L42 14 L42 36 C42 46 32 52 22 52 C14 52 10 46 10 38 L14 34 Z" fill="#80cf3c" ${S}/>
    <rect x="14" y="14" width="28" height="9" fill="#d9f99d" ${S2}/>
    <path d="M58 10 L86 10 L86 32 L104 38 C110 40 112 48 106 52 C98 56 80 50 68 46 C60 44 58 38 58 30 Z" fill="#95e04f" ${S}/>
    <rect x="58" y="10" width="28" height="9" fill="#d9f99d" ${S2}/>
  `),

  hat: wrap('0 0 120 120', `
    <circle cx="60" cy="60" r="46" fill="#f4d06f" ${S}/>
    <circle cx="60" cy="60" r="30" fill="#e5b84b" ${S}/>
    <circle cx="60" cy="60" r="24" fill="#f4d06f" ${S2}/>
    <path d="M36 46 Q60 36 84 46" fill="none" stroke="#d9534f" stroke-width="6"/>
  `),

  handbag: wrap('0 0 120 120', `
    <path d="M38 42 C38 14 82 14 82 42" fill="none" stroke="#7d3c28" stroke-width="8" stroke-linecap="round"/>
    <path d="M38 42 C38 14 82 14 82 42" fill="none" ${S2}/>
    <path d="M18 42 L102 42 L110 104 L10 104 Z" fill="#c0603e" ${S}/>
    <path d="M18 42 L60 72 L102 42 Z" fill="#d97550" ${S}/>
    <rect x="53" y="64" width="14" height="14" rx="3" fill="#ffd166" ${S2}/>
  `),

  // === BOOKS & STATIONERY ===
  book: wrap('0 0 120 180', `
    <rect x="16" y="14" width="88" height="152" rx="8" fill="#3a6ea5" ${S}/>
    <rect x="16" y="14" width="18" height="152" rx="4" fill="#254d7a" ${S}/>
    <rect x="44" y="34" width="48" height="44" rx="4" fill="#f7e3af" ${S2}/>
    <path d="M52 48 L84 48 M52 58 L78 58 M52 68 L70 68" stroke="#254d7a" stroke-width="3" stroke-linecap="round"/>
    <rect x="100" y="20" width="6" height="140" fill="#fff8e8"/>
    <polygon points="62,166 74,166 74,178 68,172 62,178" fill="#e63946"/>
  `),

  notebook: wrap('0 0 120 120', `
    <rect x="22" y="12" width="82" height="96" rx="8" fill="#70d65c" ${S}/>
    <rect x="38" y="28" width="52" height="30" rx="4" fill="#ffffff" ${S2}/>
    <path d="M46 39 L82 39 M46 49 L74 49" stroke="#64748b" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="12" y="22" width="18" height="8" rx="4" fill="#cbd5e1" ${S2}/>
    <rect x="12" y="42" width="18" height="8" rx="4" fill="#cbd5e1" ${S2}/>
    <rect x="12" y="62" width="18" height="8" rx="4" fill="#cbd5e1" ${S2}/>
    <rect x="12" y="82" width="18" height="8" rx="4" fill="#cbd5e1" ${S2}/>
  `),

  pencil_case: wrap('0 0 180 60', `
    <rect x="10" y="12" width="160" height="36" rx="14" fill="#ff9f1c" ${S}/>
    <line x1="16" y1="30" x2="152" y2="30" stroke="#fff3c4" stroke-width="4" stroke-dasharray="6 4"/>
    <rect x="148" y="24" width="16" height="12" rx="4" fill="#e2e8f0" ${S2}/>
    <circle cx="38" cy="30" r="7" fill="#e71d36"/>
  `),

  sharpener: wrap('0 0 60 60', `
    <rect x="12" y="10" width="36" height="40" rx="9" fill="#9b5de5" ${S}/>
    <rect x="20" y="18" width="12" height="24" rx="2" fill="#e2e8f0" ${S2}/>
    <circle cx="26" cy="30" r="2.8" fill="#475569"/>
    <circle cx="40" cy="30" r="6" fill="#2b193d"/>
  `),

  magazine: wrap('0 0 120 180', `
    <rect x="14" y="12" width="92" height="156" rx="5" fill="#fffaf0" ${S}/>
    <rect x="22" y="20" width="76" height="24" fill="#1d3557"/>
    <text x="60" y="38" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="16" fill="#fff">STYLE</text>
    <rect x="22" y="52" width="76" height="82" fill="#f4a261" ${S2}/>
    <circle cx="60" cy="92" r="24" fill="#e76f51"/>
    <path d="M24 146 L96 146 M24 156 L76 156" stroke="#1d3557" stroke-width="3" stroke-linecap="round"/>
  `),

  // === ELECTRONICS ===
  headphones: wrap('0 0 120 120', `
    <path d="M24 68 C24 22 96 22 96 68" fill="none" stroke="#334155" stroke-width="14" stroke-linecap="round"/>
    <path d="M24 68 C24 22 96 22 96 68" fill="none" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
    <rect x="14" y="58" width="24" height="44" rx="10" fill="#ef476f" ${S}/>
    <rect x="82" y="58" width="24" height="44" rx="10" fill="#ef476f" ${S}/>
    <rect x="28" y="64" width="10" height="32" rx="5" fill="#1e293b"/>
    <rect x="82" y="64" width="10" height="32" rx="5" fill="#1e293b"/>
  `),

  smartphone: wrap('0 0 60 120', `
    <rect x="10" y="10" width="40" height="100" rx="9" fill="#1e293b" ${S}/>
    <rect x="15" y="18" width="30" height="78" rx="4" fill="#38bdf8"/>
    <path d="M18 32 L36 18 L45 18 L18 44 Z" fill="#bae6fd" opacity="0.55"/>
    <rect x="24" y="13" width="12" height="3" rx="1.5" fill="#64748b"/>
    <circle cx="30" cy="103" r="3" fill="#64748b"/>
  `),

  controller: wrap('0 0 180 120', `
    <path d="M46 26 L134 26 C158 26 168 62 156 90 C148 106 130 104 118 82 L62 82 C50 104 32 106 24 90 C12 62 22 26 46 26 Z" fill="#e2e8f0" ${S}/>
    <path d="M44 46 L44 68 M33 57 L55 57" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>
    <circle cx="136" cy="46" r="6" fill="#22c55e" ${S2}/>
    <circle cx="148" cy="58" r="6" fill="#ef4444" ${S2}/>
    <circle cx="124" cy="58" r="6" fill="#3b82f6" ${S2}/>
    <circle cx="136" cy="70" r="6" fill="#eab308" ${S2}/>
    <circle cx="72" cy="64" r="9" fill="#475569" ${S2}/>
    <circle cx="108" cy="64" r="9" fill="#475569" ${S2}/>
  `),

  camera: wrap('0 0 120 120', `
    <rect x="34" y="22" width="38" height="16" rx="5" fill="#475569" ${S}/>
    <rect x="84" y="26" width="14" height="10" rx="3" fill="#ef4444" ${S2}/>
    <rect x="12" y="34" width="96" height="68" rx="12" fill="#e2e8f0" ${S}/>
    <rect x="12" y="52" width="96" height="36" fill="#334155"/>
    <circle cx="62" cy="70" r="24" fill="#94a3b8" ${S}/>
    <circle cx="62" cy="70" r="16" fill="#0f172a" ${S2}/>
    <circle cx="56" cy="64" r="5" fill="#38bdf8" opacity="0.8"/>
    <rect x="22" y="40" width="14" height="8" rx="2" fill="#fef08a" ${S2}/>
  `),

  speaker: wrap('0 0 120 120', `
    <rect x="16" y="14" width="88" height="92" rx="14" fill="#334155" ${S}/>
    <circle cx="60" cy="40" r="14" fill="#64748b" ${S2}/><circle cx="60" cy="40" r="6" fill="#0f172a"/>
    <circle cx="60" cy="78" r="22" fill="#64748b" ${S2}/><circle cx="60" cy="78" r="10" fill="#f59e0b"/>
  `),

  // === HOUSEHOLD, LIQUID, FRAGILE, HEAVY & LEGENDARY ===
  water_bottle: wrap('0 0 60 180', `
    <rect x="20" y="10" width="20" height="18" rx="5" fill="#1d4ed8" ${S}/>
    <path d="M22 28 L38 28 L48 56 L48 160 C48 166 44 170 38 170 L22 170 C16 170 12 166 12 160 L12 56 Z" fill="#7dd3fc" ${S}/>
    <rect x="12" y="80" width="36" height="44" fill="#38bdf8" ${S2}/>
    <path d="M18 96 Q30 88 42 96 M18 108 Q30 100 42 108" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <rect x="18" y="46" width="5" height="24" rx="2.5" fill="#fff" opacity="0.7"/>
  `),

  honey_jar: wrap('0 0 120 120', `
    <rect x="30" y="14" width="60" height="18" rx="6" fill="#d97706" ${S}/>
    <rect x="20" y="32" width="80" height="74" rx="18" fill="#fbbf24" ${S}/>
    <path d="M28 52 L92 52 L92 86 L28 86 Z" fill="#fffbeb" ${S2}/>
    <polygon points="60,57 70,63 70,75 60,81 50,75 50,63" fill="#f59e0b" ${S2}/>
    <rect x="28" y="40" width="10" height="10" rx="4" fill="#fef3c7" opacity="0.8"/>
  `),

  juice_bottle: wrap('0 0 60 120', `
    <rect x="21" y="10" width="18" height="14" rx="4" fill="#ea580c" ${S}/>
    <path d="M22 24 L38 24 L46 46 L46 104 C46 108 42 110 38 110 L22 110 C18 110 14 108 14 104 L14 46 Z" fill="#fb923c" ${S}/>
    <circle cx="30" cy="74" r="12" fill="#fde047" ${S2}/>
  `),

  mug: wrap('0 0 120 120', `
    <path d="M84 44 C108 44 108 82 84 82" fill="none" stroke="#f8fafc" stroke-width="14" stroke-linecap="round"/>
    <path d="M84 44 C108 44 108 82 84 82" fill="none" ${S2}/>
    <rect x="18" y="28" width="68" height="72" rx="12" fill="#f8fafc" ${S}/>
    <ellipse cx="52" cy="34" rx="28" ry="8" fill="#6f4e37" ${S2}/>
    <path d="M38 66 C38 58 50 58 52 64 C54 58 66 58 66 66 C66 74 52 82 52 82 C52 82 38 74 38 66 Z" fill="#ef476f"/>
  `),

  vase: wrap('0 0 120 180', `
    <path d="M38 18 L82 18 L76 48 C100 66 106 118 82 162 L38 162 C14 118 20 66 44 48 Z" fill="#e0f2fe" ${S}/>
    <path d="M26 98 L94 98 M24 118 L96 118" stroke="#2563eb" stroke-width="6"/>
    <circle cx="60" cy="108" r="14" fill="#60a5fa" ${S2}/>
    <ellipse cx="44" cy="78" rx="6" ry="18" fill="#fff" opacity="0.7"/>
  `),

  kettle: wrap('0 0 120 120', `
    <path d="M30 48 C30 16 90 16 90 48" fill="none" stroke="#475569" stroke-width="10" stroke-linecap="round"/>
    <path d="M88 64 L110 52 L106 76 Z" fill="#334155" ${S}/>
    <path d="M20 74 C20 44 40 38 60 38 C80 38 100 44 100 74 L94 104 L26 104 Z" fill="#1e293b" ${S}/>
    <ellipse cx="60" cy="40" rx="18" ry="7" fill="#64748b" ${S2}/>
    <circle cx="60" cy="34" r="5" fill="#f59e0b" ${S2}/>
    <text x="60" y="84" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="700" font-size="14" fill="#cbd5e1">4.5kg</text>
  `),

  dumbbell: wrap('0 0 180 60', `
    <rect x="44" y="23" width="92" height="14" rx="4" fill="#94a3b8" ${S}/>
    <rect x="14" y="10" width="22" height="40" rx="6" fill="#334155" ${S}/>
    <rect x="34" y="15" width="14" height="30" rx="4" fill="#475569" ${S}/>
    <rect x="144" y="10" width="22" height="40" rx="6" fill="#334155" ${S}/>
    <rect x="132" y="15" width="14" height="30" rx="4" fill="#475569" ${S}/>
    <text x="90" y="34" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="700" font-size="11" fill="#0f172a">5 KG</text>
  `),

  anvil_books: wrap('0 0 180 120', `
    <rect x="14" y="16" width="152" height="28" rx="4" fill="#7f1d1d" ${S}/>
    <rect x="14" y="46" width="152" height="28" rx="4" fill="#14532d" ${S}/>
    <rect x="14" y="76" width="152" height="28" rx="4" fill="#1e3a8a" ${S}/>
    <rect x="28" y="22" width="10" height="16" fill="#fbbf24"/><rect x="28" y="52" width="10" height="16" fill="#fbbf24"/><rect x="28" y="82" width="10" height="16" fill="#fbbf24"/>
    <text x="98" y="65" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="14" fill="#fef3c7">VOL I–III</text>
  `),

  snow_globe: wrap('0 0 120 120', `
    <circle cx="60" cy="52" r="40" fill="#bae6fd" ${S}/>
    <polygon points="36,74 52,42 68,74" fill="#15803d" ${S2}/>
    <polygon points="56,74 70,50 84,74" fill="#16a34a" ${S2}/>
    <circle cx="44" cy="34" r="3" fill="#fff"/><circle cx="72" cy="30" r="2.5" fill="#fff"/><circle cx="80" cy="48" r="3" fill="#fff"/>
    <path d="M26 84 L94 84 L100 108 L20 108 Z" fill="#92400e" ${S}/>
    <rect x="44" y="92" width="32" height="8" rx="2" fill="#fbbf24"/>
  `),

  crown_box: wrap('0 0 120 120', `
    <rect x="16" y="42" width="88" height="64" rx="12" fill="#7e22ce" ${S}/>
    <rect x="16" y="42" width="88" height="20" rx="6" fill="#9333ea" ${S}/>
    <polygon points="28,42 36,16 52,32 60,12 68,32 84,16 92,42" fill="#fbbf24" ${S}/>
    <circle cx="60" cy="30" r="5" fill="#ef4444" ${S2}/>
    <rect x="48" y="68" width="24" height="18" rx="4" fill="#fbbf24" ${S2}/>
  `),

  crystal_teapot: wrap('0 0 180 120', `
    <path d="M128 46 C162 42 164 82 132 80" fill="none" stroke="#67e8f9" stroke-width="14" stroke-linecap="round"/>
    <path d="M128 46 C162 42 164 82 132 80" fill="none" ${S2}/>
    <path d="M52 68 L20 40 L30 32 L58 52 Z" fill="#a5f3fc" ${S}/>
    <ellipse cx="90" cy="68" rx="46" ry="36" fill="#cffafe" ${S}/>
    <ellipse cx="90" cy="34" rx="22" ry="9" fill="#fbbf24" ${S}/>
    <circle cx="90" cy="22" r="7" fill="#38bdf8" ${S}/>
    <polygon points="90,52 102,68 90,84 78,68" fill="#67e8f9" ${S2}/>
  `),

  // === LIVE PETS ===
  pet_kitten: wrap('0 0 180 120', `
    <path d="M142 74 C166 64 166 36 148 34" fill="none" stroke="#f59e0b" stroke-width="12" stroke-linecap="round"/>
    <ellipse cx="96" cy="76" rx="52" ry="30" fill="#fbbf24" ${S}/>
    <path d="M84 48 L88 64 M100 46 L102 64 M116 48 L114 64" stroke="#b45309" stroke-width="4.5" stroke-linecap="round"/>
    <polygon points="32,38 38,14 58,28" fill="#fbbf24" ${S}/><polygon points="37,33 41,20 51,28" fill="#fda4af"/>
    <polygon points="78,30 92,14 96,38" fill="#fbbf24" ${S}/><polygon points="82,29 90,20 92,33" fill="#fda4af"/>
    <circle cx="62" cy="54" r="30" fill="#fcd34d" ${S}/>
    <circle cx="50" cy="50" r="4.5" fill="${INK}"/><circle cx="74" cy="50" r="4.5" fill="${INK}"/>
    <circle cx="48.5" cy="48.5" r="1.5" fill="#fff"/><circle cx="72.5" cy="48.5" r="1.5" fill="#fff"/>
    <polygon points="58,58 66,58 62,63" fill="#fb7185"/>
    <path d="M55 66 Q62 72 69 66" fill="none" ${S2}/>
    <rect x="44" y="88" width="18" height="14" rx="7" fill="#fff7ed" ${S2}/>
    <rect x="68" y="88" width="18" height="14" rx="7" fill="#fff7ed" ${S2}/>
  `),

  pet_bunny: wrap('0 0 120 120', `
    <ellipse cx="22" cy="64" rx="10" ry="26" transform="rotate(14 22 64)" fill="#d6c5b3" ${S}/>
    <ellipse cx="98" cy="64" rx="10" ry="26" transform="rotate(-14 98 64)" fill="#d6c5b3" ${S}/>
    <ellipse cx="60" cy="66" rx="38" ry="38" fill="#efe6dc" ${S}/>
    <circle cx="46" cy="58" r="4.5" fill="${INK}"/><circle cx="74" cy="58" r="4.5" fill="${INK}"/>
    <circle cx="44.5" cy="56.5" r="1.5" fill="#fff"/><circle cx="72.5" cy="56.5" r="1.5" fill="#fff"/>
    <polygon points="56,66 64,66 60,72" fill="#f472b6"/>
    <circle cx="38" cy="68" r="5" fill="#fbcfe8"/><circle cx="82" cy="68" r="5" fill="#fbcfe8"/>
  `),

  pet_hamster: wrap('0 0 120 120', `
    <circle cx="28" cy="34" r="12" fill="#d97706" ${S}/><circle cx="92" cy="34" r="12" fill="#d97706" ${S}/>
    <ellipse cx="60" cy="66" rx="44" ry="38" fill="#f59e0b" ${S}/>
    <ellipse cx="34" cy="76" rx="16" ry="14" fill="#fef3c7"/>
    <ellipse cx="86" cy="76" rx="16" ry="14" fill="#fef3c7"/>
    <circle cx="44" cy="58" r="4.5" fill="${INK}"/><circle cx="76" cy="58" r="4.5" fill="${INK}"/>
    <circle cx="60" cy="68" r="4.5" fill="#fb7185"/>
  `),
};

export function getProductSvg(catalogId, { isFolded = false } = {}) {
  const safeKey = String(catalogId || 'blocks');
  if (isFolded && ART[`${safeKey}_folded`]) {
    return ART[`${safeKey}_folded`];
  }
  return ART[safeKey] || ART.blocks;
}

export function getProductArtKeys() {
  return Object.keys(ART);
}
