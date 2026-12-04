import { CHALLENGE_CONFIG } from '../../config/challengeConfig.js';
import { RIVAL_PLATFORM } from '../../config/rivalPlatform.js';
import { getMrClawSvg } from '../../components/mascot/MrClawAvatar.js';
import { renderMascotCage } from '../../components/mascot/MascotCage.js';

const SPOTTY_PLEAS = [
  'HELP! That fox has put me in a corporate cage!',
  "I didn't even get employee benefits!",
  'Detective! Please get me out of here!',
  'I refuse to attend another mandatory meeting!',
  "Psst... the secret word is what we do to broken things. Type it anywhere.",
  'That little lock looks suspicious...',
];

const CLAW_RETREAT_LINES = [
  "This isn't over, featherbrain!",
  "I'll be scheduling a meeting about this!",
  'Our corporate takeover strategy needs another committee!',
];

const SPOTTY_RESCUE_LINES = [
  'YOU DID IT! Detective freedom restored!',
  'NammaFix lives another day!',
  'No more corporate meetings for this owl!',
  "From now on, I'm personally handling security.",
];

export function createTakeoverController({
  overlayRoot,
  restoredBannerEl,
  getOutfit,
  onPhaseChange,
  onRescued,
}) {
  let destructionTimer = null;
  let pleaTimer = null;
  let fadeTimer = null;
  let restoreTimer = null;
  let isActive = false;
  let isTakenOver = false;
  let isRescuing = false;
  let lastPleaAt = 0;
  let lastPlea = '';
  let keyBuffer = '';

  function clearTimers() {
    clearTimeout(destructionTimer);
    clearInterval(pleaTimer);
    clearTimeout(fadeTimer);
    clearTimeout(restoreTimer);
    destructionTimer = null;
    pleaTimer = null;
    fadeTimer = null;
    restoreTimer = null;
  }

  function showPlea(customText = null) {
    const now = Date.now();
    if (!customText && now - lastPleaAt < 2000) return;
    lastPleaAt = now;

    const bubble = overlayRoot.querySelector('#captureSpeechBubble');
    if (!bubble) return;

    let text = customText;
    if (!text) {
      const pool = SPOTTY_PLEAS.filter((p) => p !== lastPlea);
      text = pool[Math.floor(Math.random() * pool.length)] || SPOTTY_PLEAS[0];
      lastPlea = text;
    }

    bubble.textContent = text;
    bubble.classList.remove('faded');
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => {
      bubble.classList.add('faded');
    }, 3000);
  }

  function handleKeyBuffer(e) {
    if (!isTakenOver || isRescuing) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!e.key || e.key.length !== 1) return;

    keyBuffer = (keyBuffer + e.key.toUpperCase()).slice(-CHALLENGE_CONFIG.secretRescueWord.length);
    if (keyBuffer === CHALLENGE_CONFIG.secretRescueWord) {
      triggerRescue('keyboard');
    }
  }

  function renderTakeoverOverlay({ unlocked = false, clawText = null, clawExpr = 'COMPOSED' } = {}) {
    overlayRoot.classList.remove('hidden', 'retreating');
    overlayRoot.innerHTML = `
      <div class="takeover-panel" role="dialog" aria-modal="true" aria-labelledby="takeoverHeadline">
        <div class="takeover-banner">
          <div class="civiccorp-logo">
            <span class="civiccorp-mark">CC</span>
            <span>${RIVAL_PLATFORM.name} &mdash; Hostile Acquisition Complete</span>
          </div>
          <span style="font-size:12px;font-weight:800;">BUREAUCRACY MODE ACTIVE</span>
        </div>

        <div class="takeover-content">
          <div>
            <h2 id="takeoverHeadline" class="takeover-headline">"Don't worry, we fixed it."</h2>
            <p class="takeover-tagline">${RIVAL_PLATFORM.name} &mdash; More paperwork. Fewer solutions.</p>
            <ul class="propaganda-list">
              <li>NammaFix was spending too much time fixing actual problems.</li>
              <li>Your neighbourhood is now under professionally inefficient management.</li>
              <li>All potholes will be reviewed in our next quarterly meeting.</li>
              <li>Community upvotes have been replaced with mandatory meetings.</li>
            </ul>

            <div class="claw-takeover-row">
              <div class="claw-takeover-avatar" id="takeoverClawAvatar">
                ${getMrClawSvg(clawExpr, { facing: 'left' })}
              </div>
              <div class="claw-retreat-bubble" id="takeoverClawSpeech">
                <strong>Mr. Claw:</strong> ${
                  clawText ||
                  'All civic complaints are now safely filed inside a locked drawer. Good luck!'
                }
              </div>
            </div>
          </div>

          <div class="capture-zone">
            <span class="scared-mood-pill">${unlocked ? 'RESCUED!' : 'SCARED'}</span>
            <div id="cageContainer">
              ${renderMascotCage({
                mood: unlocked ? 'HAPPY' : 'SCARED',
                outfit: getOutfit ? getOutfit() : 'detective',
                unlocked,
              })}
            </div>
            <div id="captureSpeechBubble" class="capture-speech-bubble">
              HELP! That fox has put me in a corporate cage!
            </div>
          </div>
        </div>
      </div>
    `;

    const keyhole = overlayRoot.querySelector('#cageKeyholeBtn');
    if (keyhole && !unlocked) {
      keyhole.addEventListener('click', () => triggerRescue('keyhole'));
    }
  }

  function startDestruction() {
    if (isActive) return;
    isActive = true;
    isTakenOver = false;
    isRescuing = false;
    keyBuffer = '';
    clearTimers();

    if (onPhaseChange) onPhaseChange('DESTRUCTION');

    document.body.classList.remove('is-restoring', 'is-taken-over');
    document.body.classList.add('is-destructing');

    destructionTimer = setTimeout(() => {
      document.body.classList.remove('is-destructing');
      document.body.classList.add('is-taken-over');
      isTakenOver = true;
      if (onPhaseChange) onPhaseChange('TAKEN_OVER');

      renderTakeoverOverlay();
      document.addEventListener('keydown', handleKeyBuffer);

      showPlea("Psst... the secret word is what we do to broken things. Type it anywhere.");
      pleaTimer = setInterval(() => {
        if (isTakenOver && !isRescuing) showPlea();
      }, 3600);
    }, CHALLENGE_CONFIG.destructionDurationMs);
  }

  function triggerRescue() {
    if (!isTakenOver || isRescuing) return;
    isRescuing = true;
    isTakenOver = false;
    document.removeEventListener('keydown', handleKeyBuffer);
    clearTimers();

    if (onPhaseChange) onPhaseChange('RESCUING');

    const retreatLine = CLAW_RETREAT_LINES[Math.floor(Math.random() * CLAW_RETREAT_LINES.length)];
    renderTakeoverOverlay({
      unlocked: true,
      clawText: retreatLine,
      clawExpr: 'FURIOUS',
    });

    const rescueLine = SPOTTY_RESCUE_LINES[Math.floor(Math.random() * SPOTTY_RESCUE_LINES.length)];
    showPlea(rescueLine);

    localStorage.setItem(CHALLENGE_CONFIG.storageKeys.civicDefenderUnlocked, 'true');

    restoreTimer = setTimeout(() => {
      overlayRoot.classList.add('retreating');
      document.body.classList.remove('is-taken-over');
      document.body.classList.add('is-restoring');

      setTimeout(() => {
        overlayRoot.classList.add('hidden');
        overlayRoot.innerHTML = '';
        document.body.classList.remove('is-restoring');
        isActive = false;
        isRescuing = false;

        if (restoredBannerEl) {
          restoredBannerEl.classList.remove('hidden');
          setTimeout(() => restoredBannerEl.classList.add('hidden'), 3200);
        }

        if (onPhaseChange) onPhaseChange('RESTORED');
        if (onRescued) onRescued(rescueLine);
      }, CHALLENGE_CONFIG.restoreDurationMs);
    }, 1350);
  }

  return {
    start() {
      startDestruction();
    },
    isRunning() {
      return isActive;
    },
    destroy() {
      clearTimers();
      document.removeEventListener('keydown', handleKeyBuffer);
      document.body.classList.remove('is-destructing', 'is-taken-over', 'is-restoring');
      overlayRoot.classList.add('hidden');
      overlayRoot.innerHTML = '';
      isActive = false;
      isTakenOver = false;
      isRescuing = false;
    },
  };
}
