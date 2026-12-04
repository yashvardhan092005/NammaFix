import { CHALLENGE_CONFIG } from '../config/challengeConfig.js';
import { createSecurityGate } from '../features/security/SecurityGate.js';
import { createTakeoverController } from '../features/takeover/TakeoverController.js';

export function createChallengeController({
  securityRoot,
  takeoverRoot,
  restoredBannerEl,
  demoBarEl,
  getOutfit,
  isInInterview,
  onOpenInterview,
  onJumpToRoast,
  onMoodOverride,
  onSpottySay,
  onUnlockDefender,
}) {
  let appState = 'NORMAL'; // SECURITY_GATE | NORMAL | DESTRUCTION | TAKEN_OVER | RESCUING | RESTORED
  let queuedTakeover = false;
  let deadlineTimer = null;
  let queuedTimer = null;
  let securityGateInstance = null;
  let takeoverInstance = null;

  function setState(nextState) {
    appState = nextState;
    document.body.dataset.challengeState = nextState;
    if (nextState === 'DESTRUCTION' || nextState === 'TAKEN_OVER') {
      if (onMoodOverride) onMoodOverride('SCARED');
    } else if (nextState === 'RESCUING' || nextState === 'RESTORED') {
      if (onMoodOverride) onMoodOverride('HAPPY');
    } else if (nextState === 'SECURITY_GATE') {
      if (onMoodOverride) onMoodOverride('STERN');
    } else {
      if (onMoodOverride) onMoodOverride(null);
    }
  }

  function ensureTakeoverInstance() {
    if (takeoverInstance) return takeoverInstance;
    takeoverInstance = createTakeoverController({
      overlayRoot: takeoverRoot,
      restoredBannerEl,
      getOutfit,
      onPhaseChange: (phase) => {
        setState(phase);
      },
      onRescued: (celebrateLine) => {
        setState('RESTORED');
        setTimeout(() => {
          if (appState === 'RESTORED') setState('NORMAL');
        }, 1200);
        if (onUnlockDefender) onUnlockDefender();
        renderDemoBar();
        if (onSpottySay) onSpottySay(celebrateLine, true);
      },
    });
    return takeoverInstance;
  }

  function tryTriggerTakeover(isReplay = false) {
    if (!CHALLENGE_CONFIG.hostileTakeoverEnabled) return;
    if (!isReplay && sessionStorage.getItem(CHALLENGE_CONFIG.storageKeys.takeoverTriggered) === 'true') {
      return;
    }

    if (appState === 'SECURITY_GATE' || (isInInterview && isInInterview())) {
      queuedTakeover = true;
      return;
    }

    if (appState === 'DESTRUCTION' || appState === 'TAKEN_OVER' || appState === 'RESCUING') {
      return;
    }

    queuedTakeover = false;
    if (!isReplay) {
      sessionStorage.setItem(CHALLENGE_CONFIG.storageKeys.takeoverTriggered, 'true');
    }
    ensureTakeoverInstance().start();
  }

  function scheduleTakeoverCountdown() {
    if (!CHALLENGE_CONFIG.hostileTakeoverEnabled) return;
    if (sessionStorage.getItem(CHALLENGE_CONFIG.storageKeys.takeoverTriggered) === 'true') {
      return;
    }

    let deadline = Number(sessionStorage.getItem(CHALLENGE_CONFIG.storageKeys.takeoverDeadline) || 0);
    if (!deadline) {
      const span = CHALLENGE_CONFIG.takeoverMaxDelayMs - CHALLENGE_CONFIG.takeoverMinDelayMs;
      const delayMs = CHALLENGE_CONFIG.takeoverMinDelayMs + Math.floor(Math.random() * span);
      deadline = Date.now() + delayMs;
      sessionStorage.setItem(CHALLENGE_CONFIG.storageKeys.takeoverDeadline, String(deadline));
    }

    const remaining = Math.max(0, deadline - Date.now());
    clearTimeout(deadlineTimer);
    deadlineTimer = setTimeout(() => {
      tryTriggerTakeover(false);
    }, remaining);
  }

  function openSecurityGate() {
    if (securityGateInstance) {
      securityGateInstance.destroy();
      securityGateInstance = null;
    }
    setState('SECURITY_GATE');
    securityGateInstance = createSecurityGate({
      rootEl: securityRoot,
      onStateMood: (mood) => {
        if (onMoodOverride) onMoodOverride(mood);
      },
      onAccessGranted: (welcomeLine) => {
        securityGateInstance = null;
        setState('NORMAL');
        if (onSpottySay) onSpottySay(welcomeLine, true);
        if (queuedTakeover) {
          clearTimeout(queuedTimer);
          queuedTimer = setTimeout(() => tryTriggerTakeover(false), 1500);
        }
      },
    });
  }

  function renderDemoBar() {
    if (!demoBarEl) return;
    const defenderUnlocked =
      localStorage.getItem(CHALLENGE_CONFIG.storageKeys.civicDefenderUnlocked) === 'true';

    demoBarEl.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <strong style="font-size:12px;">Challenge Showcase</strong>
        ${
          defenderUnlocked
            ? '<span class="civic-defender-badge">&#128737; Civic Defender</span>'
            : '<span class="muted">Drop 3, Drop 6 &amp; Drop 7 controls</span>'
        }
      </div>
      <div class="challenge-demo-actions">
        <button type="button" id="demoReplayTakeoverBtn" class="btn btn-secondary btn-sm">Replay Hostile Takeover</button>
        <button type="button" id="demoReplayGateBtn" class="btn btn-secondary btn-sm">Replay Security Gate</button>
        <button type="button" id="demoRoastFormBtn" class="btn btn-secondary btn-sm">Roast My Form</button>
        <button type="button" id="demoInterviewBtn" class="btn btn-civiccorp btn-sm">Interview Showdown</button>
      </div>
    `;

    demoBarEl.querySelector('#demoReplayTakeoverBtn').addEventListener('click', () => {
      tryTriggerTakeover(true);
    });
    demoBarEl.querySelector('#demoReplayGateBtn').addEventListener('click', () => {
      sessionStorage.removeItem(CHALLENGE_CONFIG.storageKeys.gatePassed);
      openSecurityGate();
    });
    demoBarEl.querySelector('#demoRoastFormBtn').addEventListener('click', () => {
      if (onJumpToRoast) onJumpToRoast();
    });
    demoBarEl.querySelector('#demoInterviewBtn').addEventListener('click', () => {
      if (onOpenInterview) onOpenInterview();
    });
  }

  // Boot
  renderDemoBar();
  scheduleTakeoverCountdown();

  const alreadyPassed = sessionStorage.getItem(CHALLENGE_CONFIG.storageKeys.gatePassed) === 'true';
  if (CHALLENGE_CONFIG.securityGateEnabled && !alreadyPassed) {
    openSecurityGate();
  } else {
    setState('NORMAL');
  }

  return {
    getState: () => appState,
    isBlockedForIdle: () =>
      appState === 'SECURITY_GATE' ||
      appState === 'DESTRUCTION' ||
      appState === 'TAKEN_OVER' ||
      appState === 'RESCUING',
    onExitInterview() {
      if (queuedTakeover && appState === 'NORMAL') {
        clearTimeout(queuedTimer);
        queuedTimer = setTimeout(() => tryTriggerTakeover(false), 1200);
      }
    },
    destroy() {
      clearTimeout(deadlineTimer);
      clearTimeout(queuedTimer);
      if (securityGateInstance) securityGateInstance.destroy();
      if (takeoverInstance) takeoverInstance.destroy();
    },
  };
}
