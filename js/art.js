// 角色画像：用简单矢量画出风格化的奥特曼和怪兽，不使用任何官方图片。
(function (root) {
  function hero(look, opts) {
    opts = opts || {};
    const b = look.body, a = look.accent;
    const horns = look.horns
      ? `<path d="M38 30 C24 18 22 6 30 2 C32 12 38 18 44 24Z" fill="#c0c6d0"/><path d="M82 30 C96 18 98 6 90 2 C88 12 82 18 76 24Z" fill="#c0c6d0"/>`
      : '';
    return `<svg viewBox="0 0 120 170" class="hero-svg" aria-hidden="true">
      ${horns}
      <path d="M30 78 Q60 62 90 78 L98 150 Q60 166 22 150Z" fill="#dfe3ea"/>
      <path d="M30 78 Q44 72 52 74 L46 150 Q34 154 22 150Z" fill="${b}"/>
      <path d="M90 78 Q76 72 68 74 L74 150 Q86 154 98 150Z" fill="${b}"/>
      <path d="M50 74 Q60 70 70 74 L66 112 Q60 116 54 112Z" fill="${a}"/>
      <circle class="timer" cx="60" cy="96" r="8" fill="#5ad1ff" stroke="#ffffff" stroke-width="2"/>
      <ellipse cx="60" cy="44" rx="26" ry="30" fill="#e6e9ef"/>
      <path d="M60 12 Q66 26 64 50 L56 50 Q54 26 60 12Z" fill="${a}"/>
      <ellipse cx="48" cy="48" rx="9" ry="6" fill="#fff6c2" transform="rotate(-18 48 48)"/>
      <ellipse cx="72" cy="48" rx="9" ry="6" fill="#fff6c2" transform="rotate(18 72 48)"/>
      <path d="M54 64 Q60 67 66 64" stroke="#9aa3ad" stroke-width="2" fill="none"/>
      ${opts.glow ? '<circle cx="60" cy="96" r="22" fill="#fff3a0" opacity=".35"/>' : ''}
    </svg>`;
  }

  function monster(m, opts) {
    opts = opts || {};
    const c = opts.rage ? '#c0392b' : m.color;
    const spikes = [];
    const n = m.spikes || 0;
    for (let i = 0; i < n; i++) {
      const x = 40 + (60 / Math.max(1, n - 1 || 1)) * i - (n === 1 ? -30 : 0);
      spikes.push(`<path d="M${x - 8} 40 L${x} ${18 - (i % 2) * 6} L${x + 8} 40Z" fill="${opts.rage ? '#7a1f16' : shade(m.color, -30)}"/>`);
    }
    const wings = m.wings ? `<path d="M22 60 L-2 30 L10 78Z" fill="${shade(c, -20)}"/><path d="M118 60 L142 30 L130 78Z" fill="${shade(c, -20)}"/>` : '';
    const claws = m.claws ? `<path d="M14 70 Q0 52 14 40 Q20 54 30 56 Q22 62 26 74Z" fill="${shade(c, 20)}"/><path d="M126 70 Q140 52 126 40 Q120 54 110 56 Q118 62 114 74Z" fill="${shade(c, 20)}"/>` : '';
    const body = m.robot
      ? `<rect x="30" y="38" width="80" height="84" rx="14" fill="${c}"/><rect x="44" y="92" width="52" height="18" rx="5" fill="${shade(c, -30)}"/>`
      : `<ellipse cx="70" cy="84" rx="44" ry="44" fill="${c}"/><ellipse cx="70" cy="98" rx="26" ry="24" fill="${shade(c, 35)}"/>`;
    const spots = m.spots ? '<circle cx="50" cy="70" r="5" fill="#333"/><circle cx="92" cy="76" r="6" fill="#333"/><circle cx="84" cy="104" r="4" fill="#333"/>' : '';
    const glow = m.glow ? `<circle cx="70" cy="96" r="7" fill="${m.glow}"/><circle cx="56" cy="104" r="4" fill="${m.glow}"/><circle cx="84" cy="104" r="4" fill="${m.glow}"/>` : '';
    const tentacles = m.boss ? `<path d="M30 116 Q16 132 26 140" stroke="${shade(c, -20)}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M110 116 Q124 132 114 140" stroke="${shade(c, -20)}" stroke-width="8" fill="none" stroke-linecap="round"/>` : '';
    const brow = opts.rage ? '<path d="M44 58 L62 66" stroke="#222" stroke-width="4"/><path d="M96 58 L78 66" stroke="#222" stroke-width="4"/>' : '';
    const cracks = opts.cracked ? '<path d="M60 40 L66 54 L58 62 L68 76" stroke="#fff" stroke-width="2.5" fill="none" opacity=".85"/>' : '';
    return `<svg viewBox="-6 0 152 150" class="monster-svg" aria-hidden="true">
      ${wings}${spikes.join('')}${claws}${tentacles}${body}${spots}${glow}
      <ellipse cx="54" cy="70" rx="10" ry="11" fill="#fff"/><ellipse cx="86" cy="70" rx="10" ry="11" fill="#fff"/>
      <circle cx="56" cy="72" r="5" fill="#222"/><circle cx="84" cy="72" r="5" fill="#222"/>
      ${brow}
      <path d="M56 92 Q70 102 84 92" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M62 94 L64 99 L66 95Z M74 95 L76 99 L78 94Z" fill="#fff"/>
      ${cracks}
    </svg>`;
  }

  function kid(label, rescued) {
    const body = rescued ? '#ffb84d' : '#b8c0cc';
    const face = rescued ? '#ffe0b8' : '#d6dbe3';
    const bars = rescued ? '' : '<g stroke="#6b7685" stroke-width="2.5"><line x1="8" y1="2" x2="8" y2="58"/><line x1="20" y1="2" x2="20" y2="58"/><line x1="32" y1="2" x2="32" y2="58"/><line x1="4" y1="3" x2="36" y2="3"/></g>';
    return `<div class="kid ${rescued ? 'free' : 'caged'}"><svg viewBox="0 0 40 60" aria-hidden="true">
      <circle cx="20" cy="18" r="11" fill="${face}"/><rect x="10" y="30" width="20" height="22" rx="8" fill="${body}"/>
      ${rescued ? '<circle cx="16" cy="17" r="1.6" fill="#333"/><circle cx="24" cy="17" r="1.6" fill="#333"/><path d="M15 22 Q20 26 25 22" stroke="#333" stroke-width="1.5" fill="none"/>' : '<circle cx="16" cy="18" r="1.4" fill="#555"/><circle cx="24" cy="18" r="1.4" fill="#555"/>'}
      ${bars}</svg><span>${label}</span></div>`;
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.min(255, v + amt));
    const r = f(n >> 16), g = f((n >> 8) & 255), bl = f(n & 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }

  root.PY_ART = { hero, monster, kid };
})(window);
