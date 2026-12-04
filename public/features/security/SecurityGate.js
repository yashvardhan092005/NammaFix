import { CHALLENGE_CONFIG } from '../../config/challengeConfig.js';
import { getSpottySvg } from '../../components/mascot/SpottyAvatar.js';
import {
  SECURITY_QUESTIONS,
  REJECTION_LINES,
  WELCOME_LINES,
  isSecurityAnswerCorrect,
} from './securityQuestions.js';

export function createSecurityGate({ rootEl, onAccessGranted, onStateMood }) {
  let currentQuestion = SECURITY_QUESTIONS[Math.floor(Math.random() * SECURITY_QUESTIONS.length)];
  let wrongAttempts = 0;
  let lastRejection = '';
  let lockoutTimer = null;
  let stepAsideTimer = null;
  let isGranting = false;

  function pickRandomQuestion(excludeId = null) {
    const pool = SECURITY_QUESTIONS.filter((q) => q.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || SECURITY_QUESTIONS[0];
  }

  function pickRejectionLine() {
    const pool = REJECTION_LINES.filter((l) => l !== lastRejection);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || REJECTION_LINES[0];
    lastRejection = chosen;
    return chosen;
  }

  function clearTimers() {
    clearInterval(lockoutTimer);
    clearTimeout(stepAsideTimer);
    lockoutTimer = null;
    stepAsideTimer = null;
  }

  function getRemainingLockoutMs() {
    const until = Number(sessionStorage.getItem(CHALLENGE_CONFIG.storageKeys.gateLockoutUntil) || 0);
    return Math.max(0, until - Date.now());
  }

  function render({ dialogueText = 'State your civic business. Answer correctly to enter NammaFix.', dialogueType = '', mood = 'STERN', stepAside = false } = {}) {
    const remainingLockMs = getRemainingLockoutMs();
    const isLocked = remainingLockMs > 0;
    const attemptsLeft = CHALLENGE_CONFIG.maxWrongAttempts - wrongAttempts;

    rootEl.classList.remove('hidden', 'granting-exit');
    rootEl.innerHTML = `
      <div class="security-card" role="dialog" aria-modal="true" aria-labelledby="securityGateHeading">
        <div class="security-header">
          <div class="security-guard-stage">
            <div id="guardAvatar3d" class="security-guard-3d ${stepAside ? 'step-aside' : ''}">
              ${getSpottySvg(mood, 'security')}
            </div>
          </div>
          <div>
            <span class="security-title-tag">Officer Spotty &mdash; Head of Civic Security</span>
            <h2 id="securityGateHeading">NammaFix Security Check</h2>
          </div>
        </div>

        <div class="security-body">
          <div id="securityDialogue" class="security-dialogue ${dialogueType}">
            ${dialogueText}
          </div>

          <div class="security-question-box" id="securityQuestionText">
            ${currentQuestion.question}
          </div>

          <div id="lockoutPanel" class="lockout-panel ${isLocked ? '' : 'hidden'}">
            <div class="lockout-heading">SECURITY LOCKDOWN</div>
            <div>Three strikes! You're spending 15 seconds in the civic waiting room.</div>
            <div id="lockoutTimerNum" class="lockout-timer-num">${Math.ceil(remainingLockMs / 1000)}s</div>
            <div class="lockout-bar-track">
              <div id="lockoutBarFill" class="lockout-bar-fill" style="width:${Math.min(100, (remainingLockMs / (CHALLENGE_CONFIG.lockoutDurationSec * 1000)) * 100)}%"></div>
            </div>
          </div>

          <form id="securityForm" class="security-input-row">
            <input
              type="text"
              id="securityAnswerInput"
              class="security-input"
              placeholder="Type your answer..."
              autocomplete="off"
              ${isLocked || isGranting ? 'disabled' : ''}
              aria-label="Security answer"
            />
            <button
              type="submit"
              id="securityVerifyBtn"
              class="btn btn-primary"
              ${isLocked || isGranting ? 'disabled' : ''}
            >
              Verify Identity
            </button>
          </form>

          <div class="security-meta-row">
            <span id="attemptsMeta">Remaining attempts: ${attemptsLeft} of ${CHALLENGE_CONFIG.maxWrongAttempts}</span>
            <span>Press Enter to verify</span>
          </div>
        </div>
      </div>
    `;

    const form = rootEl.querySelector('#securityForm');
    const input = rootEl.querySelector('#securityAnswerInput');
    if (input && !isLocked && !isGranting) {
      setTimeout(() => input.focus(), 40);
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (isGranting || getRemainingLockoutMs() > 0) return;
        handleSubmission(input.value);
      });
    }

    if (isLocked) {
      startLockoutCountdown();
    }
  }

  function startLockoutCountdown() {
    clearInterval(lockoutTimer);
    if (onStateMood) onStateMood('STERN');

    const totalMs = CHALLENGE_CONFIG.lockoutDurationSec * 1000;
    lockoutTimer = setInterval(() => {
      const remMs = getRemainingLockoutMs();
      const numEl = rootEl.querySelector('#lockoutTimerNum');
      const fillEl = rootEl.querySelector('#lockoutBarFill');
      if (numEl) numEl.textContent = `${Math.ceil(remMs / 1000)}s`;
      if (fillEl) fillEl.style.width = `${Math.max(0, (remMs / totalMs) * 100)}%`;

      if (remMs <= 0) {
        clearInterval(lockoutTimer);
        lockoutTimer = null;
        sessionStorage.removeItem(CHALLENGE_CONFIG.storageKeys.gateLockoutUntil);
        wrongAttempts = 0;
        currentQuestion = pickRandomQuestion(currentQuestion.id);
        render({
          dialogueText: 'Your sentence is complete. Try not to disappoint me again.',
          dialogueType: '',
          mood: 'STERN',
        });
      }
    }, 100);
  }

  function handleSubmission(rawValue) {
    if (isSecurityAnswerCorrect(currentQuestion, rawValue)) {
      isGranting = true;
      clearTimers();
      sessionStorage.setItem(CHALLENGE_CONFIG.storageKeys.gatePassed, 'true');
      sessionStorage.removeItem(CHALLENGE_CONFIG.storageKeys.gateLockoutUntil);

      const welcome = WELCOME_LINES[Math.floor(Math.random() * WELCOME_LINES.length)];
      render({
        dialogueText: `ACCESS GRANTED — ${welcome}`,
        dialogueType: 'granted',
        mood: 'HAPPY',
        stepAside: true,
      });

      if (onStateMood) onStateMood('HAPPY');

      stepAsideTimer = setTimeout(() => {
        rootEl.classList.add('granting-exit');
        setTimeout(() => {
          rootEl.classList.add('hidden');
          rootEl.innerHTML = '';
          if (onAccessGranted) onAccessGranted(welcome);
        }, 420);
      }, 900);
      return;
    }

    // Wrong answer
    wrongAttempts += 1;
    if (wrongAttempts >= CHALLENGE_CONFIG.maxWrongAttempts) {
      const until = Date.now() + CHALLENGE_CONFIG.lockoutDurationSec * 1000;
      sessionStorage.setItem(CHALLENGE_CONFIG.storageKeys.gateLockoutUntil, String(until));
      render({
        dialogueText: "Three strikes! You're spending 15 seconds in the civic waiting room.",
        dialogueType: 'error',
        mood: 'STERN',
      });
      return;
    }

    const line = pickRejectionLine();
    render({
      dialogueText: `${line} (${CHALLENGE_CONFIG.maxWrongAttempts - wrongAttempts} attempts remaining)`,
      dialogueType: 'error',
      mood: 'STERN',
    });

    const guard = rootEl.querySelector('#guardAvatar3d');
    const input = rootEl.querySelector('#securityAnswerInput');
    if (guard) {
      guard.classList.remove('shake-head');
      void guard.offsetWidth;
      guard.classList.add('shake-head');
    }
    if (input) {
      input.value = '';
      input.classList.add('flash-error');
      setTimeout(() => input.classList.remove('flash-error'), 650);
    }
  }

  render();

  return {
    destroy() {
      clearTimers();
      rootEl.classList.add('hidden');
      rootEl.innerHTML = '';
    },
  };
}
