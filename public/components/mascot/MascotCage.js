import { getSpottySvg } from './SpottyAvatar.js';

export function renderMascotCage({ mood = 'SCARED', outfit = 'detective', unlocked = false }) {
  return `
    <div class="cage-wrapper ${unlocked ? 'cage-unlocked' : ''}">
      <div class="cage-spotty-inner">
        <div class="cage-spotty-3d mood-${mood}">
          ${getSpottySvg(mood, outfit)}
        </div>
      </div>

      <div class="cage-bars" aria-hidden="true">
        <span class="cage-bar"></span>
        <span class="cage-bar"></span>
        <span class="cage-bar"></span>
        <span class="cage-bar"></span>
        <span class="cage-bar"></span>
      </div>

      <button
        type="button"
        id="cageKeyholeBtn"
        class="cage-keyhole-btn"
        aria-label="Unlock Spotty's cage keyhole"
        title="Suspicious little lock..."
      >
        <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
          <rect x="4" y="12" width="24" height="17" rx="4" fill="#d97706" stroke="#262626" stroke-width="2"/>
          <path d="M9 12 V8 A7 7 0 0 1 23 8 V12" fill="none" stroke="#262626" stroke-width="2.5"/>
          <circle cx="16" cy="18.5" r="2.6" fill="#111827"/>
          <polygon points="14.6,20 17.4,20 18.2,25.5 13.8,25.5" fill="#111827"/>
        </svg>
      </button>
    </div>
  `;
}
