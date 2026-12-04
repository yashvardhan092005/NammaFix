export function getSpottySvg(mood = 'HAPPY', outfit = 'detective', opts = {}) {
  const m = String(mood || 'HAPPY').toUpperCase();
  const isBored = m === 'BORED' || m === 'SAD' || m === 'DEFEATED';
  const isAnnoyed = m === 'ANNOYED';
  const isStern = m === 'STERN';
  const isSmug = m === 'SMUG';
  const isNervous = m === 'NERVOUS';
  const isPanicking = m === 'PANICKING';
  const isScared = m === 'SCARED';
  const isVictorious = m === 'VICTORIOUS';
  const isConfident = m === 'CONFIDENT' || m === 'HAPPY';
  const isCorporate = outfit === 'corporate';
  const isSecurity = outfit === 'security';
  const facingRight = opts.facing === 'right';
  const pupilShiftX = facingRight ? 2.6 : 0;

  const browLeft = isScared
    ? '<path d="M26 36 Q35 28 44 35" fill="none" stroke="#1b4332" stroke-width="2.8" stroke-linecap="round"/>'
    : isSmug
    ? '<path d="M27 36 Q35 29 44 36" fill="none" stroke="#1b4332" stroke-width="2.8" stroke-linecap="round"/>'
    : isAnnoyed || isPanicking || isStern
    ? '<line x1="27" y1="34" x2="43" y2="41" stroke="#1b4332" stroke-width="3" stroke-linecap="round"/>'
    : isNervous
    ? '<line x1="27" y1="39" x2="43" y2="35" stroke="#1b4332" stroke-width="2.6" stroke-linecap="round"/>'
    : isBored
    ? '<line x1="27" y1="39" x2="43" y2="39" stroke="#1b4332" stroke-width="2.5" stroke-linecap="round"/>'
    : '';

  const browRight = isScared
    ? '<path d="M56 35 Q65 28 74 36" fill="none" stroke="#1b4332" stroke-width="2.8" stroke-linecap="round"/>'
    : isSmug
    ? '<line x1="56" y1="39" x2="73" y2="38" stroke="#1b4332" stroke-width="2.6" stroke-linecap="round"/>'
    : isAnnoyed || isPanicking || isStern
    ? '<line x1="73" y1="34" x2="57" y2="41" stroke="#1b4332" stroke-width="3" stroke-linecap="round"/>'
    : isNervous
    ? '<line x1="57" y1="36" x2="73" y2="41" stroke="#1b4332" stroke-width="2.6" stroke-linecap="round"/>'
    : isBored
    ? '<line x1="57" y1="39" x2="73" y2="39" stroke="#1b4332" stroke-width="2.5" stroke-linecap="round"/>'
    : '';

  const eyeRadius = isScared ? 13.2 : isPanicking ? 12.5 : 11;
  const pupilRadius = isScared ? 2.5 : isPanicking ? 3 : isNervous || isAnnoyed ? 3.8 : 5;

  const eyeLid = isBored
    ? '<path d="M26 46 H48 A11 11 0 0 0 26 46 Z" fill="#2d6a4f"/><path d="M52 46 H74 A11 11 0 0 0 52 46 Z" fill="#2d6a4f"/>'
    : '';

  const sunglasses = isSecurity
    ? `
      <rect x="24" y="40" width="24" height="14" rx="4" fill="#0f172a" stroke="#334155" stroke-width="1.8"/>
      <rect x="52" y="40" width="24" height="14" rx="4" fill="#0f172a" stroke="#334155" stroke-width="1.8"/>
      <line x1="48" y1="45" x2="52" y2="45" stroke="#475569" stroke-width="2.2"/>
      <line x1="27" y1="44" x2="34" y2="43" stroke="#94a3b8" stroke-width="1.4" stroke-linecap="round"/>
      <line x1="55" y1="44" x2="62" y2="43" stroke="#94a3b8" stroke-width="1.4" stroke-linecap="round"/>
    `
    : '';

  const sweatDrops =
    isNervous || isPanicking || isScared
      ? `<path d="M18 40 Q14 48 18 52 Q22 48 18 40 Z" fill="#38bdf8"/>` +
        (isPanicking || isScared
          ? `<path d="M82 37 Q78 45 82 49 Q86 45 82 37 Z" fill="#38bdf8"/>`
          : '')
      : '';

  const smileArc = isScared
    ? '<path d="M43 63 Q46 58 50 62 Q54 58 57 63" fill="none" stroke="#92400e" stroke-width="2" stroke-linecap="round"/>'
    : isSmug
    ? '<path d="M43 61 Q52 64 59 58" fill="none" stroke="#92400e" stroke-width="2.2" stroke-linecap="round"/>'
    : isConfident || isVictorious
    ? '<path d="M43 60 Q50 65 57 60" fill="none" stroke="#92400e" stroke-width="2" stroke-linecap="round"/>'
    : isBored || isPanicking || isStern
    ? '<path d="M44 62 Q50 58 56 62" fill="none" stroke="#92400e" stroke-width="2" stroke-linecap="round"/>'
    : '';

  const hatTransform = isPanicking || isScared ? ' transform="rotate(-14 50 28)"' : '';

  const leftWing = isVictorious
    ? '<path d="M22 58 Q10 40 20 32 Q26 44 25 60 Z" fill="#14532d"/>'
    : isSecurity
    ? '<path d="M23 58 Q33 65 44 66 Q33 74 22 68 Z" fill="#14532d"/>'
    : isBored
    ? '<path d="M22 60 Q17 76 24 85 Q28 73 25 60 Z" fill="#14532d"/>'
    : '<path d="M22 55 Q15 66 22 76 Q27 67 25 56 Z" fill="#14532d"/>';

  const rightWing = isVictorious
    ? '<path d="M78 58 Q90 40 80 32 Q74 44 75 60 Z" fill="#14532d"/>'
    : isSecurity
    ? '<path d="M77 58 Q67 65 56 66 Q67 74 78 68 Z" fill="#14532d"/>'
    : isBored
    ? '<path d="M78 60 Q83 76 76 85 Q72 73 75 60 Z" fill="#14532d"/>'
    : '<path d="M78 55 Q85 66 78 76 Q73 67 75 56 Z" fill="#14532d"/>';

  const bodyOutfit = isSecurity
    ? `
      <path d="M25 59 Q50 55 75 59 L73 87 Q50 92 27 87 Z" fill="#1e293b"/>
      <polygon points="44,58 56,58 50,74" fill="#e2e8f0"/>
      <polygon points="48,60 52,60 53,79 50,82 47,79" fill="#0f172a"/>
      <polygon points="62,64 67,67 65,73 59,73 57,67" fill="#facc15" stroke="#a16207" stroke-width="1"/>
    `
    : isCorporate
    ? `
      <path d="M26 60 Q50 56 74 60 L72 86 Q50 92 28 86 Z" fill="#1f2937"/>
      <polygon points="43,58 57,58 50,74" fill="#ffffff"/>
      <polygon points="48,60 52,60 53,79 50,83 47,79" fill="#d97706"/>
      <circle cx="62" cy="69" r="3" fill="#facc15" stroke="#a16207" stroke-width="1"/>
    `
    : `
      <ellipse cx="50" cy="68" rx="18" ry="18" fill="#fef3c7"/>
      <circle cx="44" cy="63" r="2" fill="#84a98c"/>
      <circle cx="56" cy="63" r="2" fill="#84a98c"/>
      <circle cx="50" cy="71" r="2" fill="#84a98c"/>
      <circle cx="43" cy="76" r="1.8" fill="#84a98c"/>
      <circle cx="57" cy="76" r="1.8" fill="#84a98c"/>
    `;

  const hatSvg = isSecurity
    ? `
      <g>
        <path d="M25 29 Q50 13 75 29 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.8"/>
        <ellipse cx="50" cy="30" rx="28" ry="4.5" fill="#0f172a"/>
        <polygon points="46,19 54,19 52,25 48,25" fill="#facc15"/>
      </g>
    `
    : isCorporate
    ? `
      <g${hatTransform}>
        <polygon points="32,29 38,14 46,23 50,11 54,23 62,14 68,29" fill="#facc15" stroke="#a16207" stroke-width="1.8"/>
        <rect x="31" y="28" width="38" height="5" rx="2" fill="#eab308" stroke="#a16207" stroke-width="1.5"/>
      </g>
    `
    : `
      <g${hatTransform}>
        <path d="M26 31 Q50 10 74 31 Z" fill="#a68a64" stroke="#4a3f35" stroke-width="2"/>
        <ellipse cx="50" cy="31" rx="28" ry="5" fill="#7f6a4e" stroke="#4a3f35" stroke-width="1.8"/>
        <circle cx="50" cy="14" r="3.5" fill="#4a3f35"/>
      </g>
    `;

  const magnifyingGlass = isSecurity
    ? ''
    : `
      <line x1="76" y1="64" x2="88" y2="79" stroke="#582f0e" stroke-width="4" stroke-linecap="round"/>
      <circle cx="71" cy="57" r="9" fill="rgba(186,230,253,0.55)" stroke="#334155" stroke-width="3"/>
    `;

  return `
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
      <g class="spotty-wing-left">${leftWing}</g>
      <ellipse cx="50" cy="64" rx="28" ry="27" fill="#1b4332"/>
      ${bodyOutfit}
      <path d="M38 90 L34 96 M38 90 L38 96 M38 90 L42 96" stroke="#d97706" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M62 90 L58 96 M62 90 L62 96 M62 90 L66 96" stroke="#d97706" stroke-width="2.5" stroke-linecap="round"/>
      <polygon points="24,33 34,36 28,44" fill="#1b4332"/>
      <polygon points="76,33 66,36 72,44" fill="#1b4332"/>
      ${hatSvg}
      <circle cx="37" cy="48" r="${eyeRadius}" fill="#ffffff" stroke="#1b4332" stroke-width="2"/>
      <circle cx="63" cy="48" r="${eyeRadius}" fill="#ffffff" stroke="#1b4332" stroke-width="2"/>
      <circle cx="${38 + pupilShiftX}" cy="48" r="${pupilRadius}" fill="#0f172a"/>
      <circle cx="${62 + pupilShiftX}" cy="48" r="${pupilRadius}" fill="#0f172a"/>
      <circle cx="${40 + pupilShiftX}" cy="46" r="1.8" fill="#ffffff"/>
      <circle cx="${64 + pupilShiftX}" cy="46" r="1.8" fill="#ffffff"/>
      ${eyeLid}
      ${sunglasses}
      ${browLeft}
      ${browRight}
      ${sweatDrops}
      <g class="spotty-mouth">
        <polygon points="46,53 54,53 50,59" fill="#f59e0b" stroke="#b45309" stroke-width="1"/>
        <ellipse class="spotty-mouth-open" cx="50" cy="58" rx="3.2" ry="2.2" fill="#7c2d12"/>
      </g>
      ${smileArc}
      <g class="spotty-hand-group ${isScared ? 'spotty-tremble' : ''}">
        ${rightWing}
        ${magnifyingGlass}
      </g>
    </svg>
  `;
}

export function renderSpottyInto(el, mood = 'HAPPY', outfit = 'detective', animClass = '') {
  if (!el) return;
  el.innerHTML = getSpottySvg(mood, outfit);
  el.dataset.mood = mood;
  if (animClass) {
    el.classList.remove('anim-bounce', 'anim-spin', 'anim-shake');
    void el.offsetWidth;
    el.classList.add(animClass);
  }
}
