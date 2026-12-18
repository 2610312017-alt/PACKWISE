/**
 * Illustrated 2D customer avatars, handling stamp icons, boutique sticker icons,
 * and warehouse upgrade icons. All keyed strictly by allowlisted IDs.
 */

const INK = '#261e18';
const S = `stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"`;

function wrap(inner, vb = '0 0 64 64') {
  return `<svg viewBox="${vb}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}

const AVATARS = {
  maya: wrap(`
    <circle cx="32" cy="32" r="30" fill="#dbeafe" ${S}/>
    <path d="M12 60 C14 44 50 44 52 60" fill="#3b82f6" ${S}/>
    <circle cx="32" cy="28" r="16" fill="#2e201b" ${S}/>
    <circle cx="32" cy="30" r="12" fill="#f7c8a0" ${S}/>
    <path d="M20 26 Q32 16 44 26" fill="#2e201b"/>
    <circle cx="27" cy="30" r="1.8" fill="${INK}"/><circle cx="37" cy="30" r="1.8" fill="${INK}"/>
    <path d="M28 36 Q32 39 36 36" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `),
  budi: wrap(`
    <circle cx="32" cy="32" r="30" fill="#fef3c7" ${S}/>
    <path d="M12 60 C14 44 50 44 52 60" fill="#16a34a" ${S}/>
    <circle cx="32" cy="30" r="13" fill="#e0a97b" ${S}/>
    <path d="M19 26 C20 14 44 14 45 26 Z" fill="#1f2937" ${S}/>
    <rect x="23" y="27" width="7" height="5" rx="1.5" fill="none" stroke="${INK}" stroke-width="2"/>
    <rect x="34" y="27" width="7" height="5" rx="1.5" fill="none" stroke="${INK}" stroke-width="2"/>
    <line x1="30" y1="29.5" x2="34" y2="29.5" stroke="${INK}" stroke-width="2"/>
    <path d="M28 36 Q32 39 36 36" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `),
  clara: wrap(`
    <circle cx="32" cy="32" r="30" fill="#fce7f3" ${S}/>
    <path d="M12 60 C14 44 50 44 52 60" fill="#ec4899" ${S}/>
    <circle cx="32" cy="32" r="13" fill="#f3be96" ${S}/>
    <path d="M18 24 C18 12 46 12 46 24 Z" fill="#ffffff" ${S}/>
    <circle cx="24" cy="14" r="6" fill="#fff" ${S}/><circle cx="32" cy="11" r="6" fill="#fff" ${S}/><circle cx="40" cy="14" r="6" fill="#fff" ${S}/>
    <circle cx="27" cy="32" r="1.8" fill="${INK}"/><circle cx="37" cy="32" r="1.8" fill="${INK}"/>
    <path d="M28 38 Q32 41 36 38" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `),
  kenji: wrap(`
    <circle cx="32" cy="32" r="30" fill="#e0e7ff" ${S}/>
    <path d="M12 60 C14 44 50 44 52 60" fill="#6366f1" ${S}/>
    <circle cx="32" cy="30" r="13" fill="#fbd2b0" ${S}/>
    <path d="M18 28 C18 13 46 13 46 28" fill="none" stroke="#ef4444" stroke-width="5"/>
    <rect x="14" y="25" width="6" height="11" rx="3" fill="#ef4444" ${S}/>
    <rect x="44" y="25" width="6" height="11" rx="3" fill="#ef4444" ${S}/>
    <circle cx="27" cy="31" r="1.8" fill="${INK}"/><circle cx="37" cy="31" r="1.8" fill="${INK}"/>
    <path d="M29 37 L35 37" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `),
  nadia: wrap(`
    <circle cx="32" cy="32" r="30" fill="#d1fae5" ${S}/>
    <path d="M12 60 C14 44 50 44 52 60" fill="#0d9488" ${S}/>
    <circle cx="32" cy="31" r="16" fill="#5eead4" ${S}/>
    <circle cx="32" cy="31" r="11" fill="#e5b186" ${S}/>
    <circle cx="28" cy="31" r="1.7" fill="${INK}"/><circle cx="36" cy="31" r="1.7" fill="${INK}"/>
    <path d="M28 36 Q32 39 36 36" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `),
  omar: wrap(`
    <circle cx="32" cy="32" r="30" fill="#ffedd5" ${S}/>
    <path d="M12 60 C14 44 50 44 52 60" fill="#b45309" ${S}/>
    <circle cx="32" cy="30" r="13" fill="#c68652" ${S}/>
    <path d="M19 25 Q32 14 45 25 Z" fill="#27272a"/>
    <path d="M22 36 Q32 47 42 36 L40 42 Q32 48 24 42 Z" fill="#27272a"/>
    <circle cx="27" cy="29" r="1.8" fill="${INK}"/><circle cx="37" cy="29" r="1.8" fill="${INK}"/>
  `),
  orion: wrap(`
    <circle cx="32" cy="32" r="30" fill="#ede9fe" ${S}/>
    <path d="M12 60 C14 44 50 44 52 60" fill="#4c1d95" ${S}/>
    <circle cx="32" cy="32" r="13" fill="#f2be94" ${S}/>
    <rect x="17" y="14" width="30" height="10" rx="4" fill="#1e293b" ${S}/>
    <circle cx="32" cy="19" r="3" fill="#fbbf24"/>
    <circle cx="27" cy="31" r="4" fill="#38bdf8" ${S}/>
    <circle cx="37" cy="31" r="1.8" fill="${INK}"/>
    <path d="M28 38 Q32 41 36 38" fill="none" stroke="${INK}" stroke-width="2"/>
  `),
  aurelia: wrap(`
    <circle cx="32" cy="32" r="30" fill="#fef08a" ${S}/>
    <path d="M10 60 C14 42 50 42 54 60" fill="#7e22ce" ${S}/>
    <circle cx="32" cy="33" r="13" fill="#fde0c8" ${S}/>
    <polygon points="18,22 22,8 29,17 32,6 35,17 42,8 46,22" fill="#f59e0b" ${S}/>
    <circle cx="32" cy="15" r="2.5" fill="#ef4444"/>
    <circle cx="27" cy="32" r="1.8" fill="${INK}"/>
    <circle cx="37" cy="32" r="4" fill="none" stroke="#d97706" stroke-width="2.2"/>
    <circle cx="37" cy="32" r="1.4" fill="${INK}"/>
    <path d="M28 39 Q32 42 36 39" fill="none" stroke="#be123c" stroke-width="2.2" stroke-linecap="round"/>
  `),
};

export const STAMP_DEFS = {
  depot: [
    { id: 'fragile', label: 'Fragile', color: '#e0454c', bg: '#ff7077', icon: '<path d="M10 6 H22 L20 15 A4 4 0 0 1 12 15 Z M16 19 V26 M12 26 H20 M16 9 L14 13 L18 15" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' },
    { id: 'upright', label: 'Upright', color: '#f07c2c', bg: '#ffa559', icon: '<path d="M11 22 V10 M7 14 L11 10 L15 14 M21 22 V10 M17 14 L21 10 L25 14 M8 26 H24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' },
    { id: 'heavy', label: 'Heavy', color: '#48ad4e', bg: '#73d479', icon: '<path d="M12 11 A4 4 0 0 1 20 11 M8 14 H24 L26 25 H6 Z" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' },
    { id: 'leak', label: 'Keep Dry', color: '#30a2dc', bg: '#67c8f7', icon: '<path d="M16 6 C16 6 8 15 8 20 A8 8 0 0 0 24 20 C24 15 16 6 16 6 Z" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/>' },
    { id: 'pet', label: 'Pet / VIP', color: '#d8b216', bg: '#f6dc58', icon: '<circle cx="11" cy="11" r="2.3" fill="#fff"/><circle cx="16" cy="9" r="2.3" fill="#fff"/><circle cx="21" cy="11" r="2.3" fill="#fff"/><ellipse cx="16" cy="19" rx="6" ry="5" fill="#fff"/>' },
  ],
  clothing: [
    { id: 'heart', label: 'Heart', color: '#e14d7c', bg: '#ff85ab', icon: '<path d="M16 25 C16 25 7 19 7 13 A4.5 4.5 0 0 1 16 11 A4.5 4.5 0 0 1 25 13 C25 19 16 25 16 25 Z" fill="#fff"/>' },
    { id: 'star', label: 'Star', color: '#e5a41c', bg: '#ffd166', icon: '<polygon points="16,6 19,13 26,13.5 20.5,18 22,25 16,21.5 10,25 11.5,18 6,13.5 13,13" fill="#fff"/>' },
    { id: 'bow', label: 'Bow', color: '#8b5cf6', bg: '#b794f6', icon: '<polygon points="6,10 15,16 6,22" fill="#fff"/><polygon points="26,10 17,16 26,22" fill="#fff"/><circle cx="16" cy="16" r="3" fill="#fff"/>' },
    { id: 'daisy', label: 'Daisy', color: '#10b981', bg: '#5eead4', icon: '<circle cx="16" cy="9" r="3.5" fill="#fff"/><circle cx="16" cy="23" r="3.5" fill="#fff"/><circle cx="9" cy="16" r="3.5" fill="#fff"/><circle cx="23" cy="16" r="3.5" fill="#fff"/><circle cx="16" cy="16" r="3" fill="#fde047"/>' },
    { id: 'fragile', label: 'Delicate', color: '#e0454c', bg: '#ff7077', icon: '<path d="M10 6 H22 L20 15 A4 4 0 0 1 12 15 Z M16 19 V26 M12 26 H20" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' },
  ],
};

export function getAvatarSvg(avatarId) {
  return AVATARS[avatarId] || AVATARS.maya;
}

export function getStampIconSvg(stampId, mode = 'depot') {
  const all = [...STAMP_DEFS[mode === 'clothing' ? 'clothing' : 'depot'], ...STAMP_DEFS.depot, ...STAMP_DEFS.clothing];
  const found = all.find((s) => s.id === stampId) || STAMP_DEFS.depot[0];
  return `<svg viewBox="0 0 32 32" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${found.icon}</svg>`;
}
