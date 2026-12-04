export function getClawExpression(patience) {
  if (patience <= 0) return 'IMPRESSED';
  if (patience <= 25) return 'FURIOUS';
  if (patience <= 50) return 'FRUSTRATED';
  if (patience <= 75) return 'IRRITATED';
  return 'COMPOSED';
}

export function getMrClawSvg(expression = 'COMPOSED', opts = {}) {
  const expr = String(expression || 'COMPOSED').toUpperCase();
  const isFurious = expr === 'FURIOUS';
  const isFrustrated = expr === 'FRUSTRATED';
  const isIrritated = expr === 'IRRITATED';
  const isImpressed = expr === 'IMPRESSED';
  const facingLeft = opts.facing === 'left';
  const pupilShiftX = facingLeft ? -2.2 : 0;

  const brows = isFurious
    ? '<line x1="29" y1="36" x2="45" y2="43" stroke="#262626" stroke-width="3.2" stroke-linecap="round"/><line x1="71" y1="36" x2="55" y2="43" stroke="#262626" stroke-width="3.2" stroke-linecap="round"/>'
    : isFrustrated
    ? '<line x1="29" y1="38" x2="45" y2="42" stroke="#262626" stroke-width="2.8" stroke-linecap="round"/><line x1="71" y1="38" x2="55" y2="42" stroke="#262626" stroke-width="2.8" stroke-linecap="round"/>'
    : isIrritated
    ? '<line x1="29" y1="36" x2="45" y2="39" stroke="#262626" stroke-width="2.5" stroke-linecap="round"/><line x1="55" y1="40" x2="71" y2="35" stroke="#262626" stroke-width="2.5" stroke-linecap="round"/>'
    : '<line x1="29" y1="38" x2="45" y2="39" stroke="#262626" stroke-width="2.2" stroke-linecap="round"/><line x1="55" y1="39" x2="71" y2="38" stroke="#262626" stroke-width="2.2" stroke-linecap="round"/>';

  const mouth = isImpressed
    ? '<path d="M43 60 Q50 65 57 60" fill="none" stroke="#262626" stroke-width="2.2" stroke-linecap="round"/>'
    : isFurious || isFrustrated
    ? '<path d="M43 63 Q50 57 57 63" fill="none" stroke="#262626" stroke-width="2.4" stroke-linecap="round"/>'
    : isIrritated
    ? '<line x1="43" y1="61" x2="57" y2="60" stroke="#262626" stroke-width="2.2" stroke-linecap="round"/>'
    : '<path d="M43 60 Q52 63 58 58" fill="none" stroke="#262626" stroke-width="2" stroke-linecap="round"/>';

  const steam = isFurious
    ? '<circle cx="17" cy="28" r="4" fill="#fca5a5" opacity="0.8"/><circle cx="13" cy="20" r="3" fill="#fecaca" opacity="0.7"/><circle cx="83" cy="28" r="4" fill="#fca5a5" opacity="0.8"/><circle cx="87" cy="20" r="3" fill="#fecaca" opacity="0.7"/>'
    : '';

  const handGroup = isImpressed
    ? `
      <g class="claw-hand-group claw-applause">
        <circle cx="24" cy="76" r="5" fill="#A64B28" stroke="#262626" stroke-width="1.5"/>
        <circle cx="76" cy="76" r="5" fill="#A64B28" stroke="#262626" stroke-width="1.5"/>
      </g>
    `
    : `
      <g class="claw-hand-group">
        <path d="M24 72 Q15 62 25 53" fill="none" stroke="#262626" stroke-width="6" stroke-linecap="round"/>
        <circle cx="25" cy="52" r="4.5" fill="#A64B28" stroke="#262626" stroke-width="1.4"/>
      </g>
    `;

  const eyeHeight = isFurious ? 5 : 8;

  return `
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
      ${steam}
      <!-- Fox Tail -->
      <g class="claw-tail">
        <path d="M74 86 Q94 74 90 54 Q84 62 76 72 Z" fill="#A64B28" stroke="#262626" stroke-width="1.5"/>
        <path d="M90 54 Q88 60 83 64 Q89 63 91 58 Z" fill="#E7C5A5"/>
      </g>

      <!-- Pointed Fox Ears -->
      <polygon points="24,38 19,12 41,28" fill="#A64B28" stroke="#262626" stroke-width="2"/>
      <polygon points="25,33 22,18 36,28" fill="#E7C5A5"/>
      <polygon points="76,38 81,12 59,28" fill="#A64B28" stroke="#262626" stroke-width="2"/>
      <polygon points="75,33 78,18 64,28" fill="#E7C5A5"/>

      <!-- Formal Black Suit -->
      <path d="M22 66 Q50 60 78 66 L82 96 L18 96 Z" fill="#262626"/>
      <!-- White Shirt & Tie -->
      <polygon points="40,65 60,65 50,86" fill="#ffffff"/>
      <polygon points="48,66 52,66 54,88 50,93 46,88" fill="#A64B28"/>

      <!-- Fox Head & Cheek Fur -->
      <ellipse cx="50" cy="45" rx="25" ry="22" fill="#A64B28" stroke="#262626" stroke-width="1.8"/>
      <path d="M25 46 Q38 48 50 65 Q62 48 75 46 Q73 64 50 67 Q27 64 25 46 Z" fill="#E7C5A5"/>

      <!-- Eyes -->
      <ellipse cx="38" cy="45" rx="5.5" ry="${eyeHeight * 0.55}" fill="#ffffff"/>
      <ellipse cx="62" cy="45" rx="5.5" ry="${eyeHeight * 0.55}" fill="#ffffff"/>
      <circle cx="${38 + pupilShiftX}" cy="45" r="2.6" fill="#111827"/>
      <circle cx="${62 + pupilShiftX}" cy="45" r="2.6" fill="#111827"/>

      <!-- Rectangular Glasses -->
      <rect x="29" y="40" width="17" height="10" rx="2" fill="rgba(255,255,255,0.15)" stroke="#262626" stroke-width="2.2"/>
      <rect x="54" y="40" width="17" height="10" rx="2" fill="rgba(255,255,255,0.15)" stroke="#262626" stroke-width="2.2"/>
      <line x1="46" y1="45" x2="54" y2="45" stroke="#262626" stroke-width="2.2"/>

      ${brows}
      <!-- Fox Snout & Nose -->
      <polygon points="47,53 53,53 50,57" fill="#262626"/>
      <g class="claw-mouth">
        ${mouth}
        <ellipse class="claw-mouth-open" cx="50" cy="61" rx="4" ry="2.6" fill="#7f1d1d"/>
      </g>
      ${handGroup}
    </svg>
  `;
}
