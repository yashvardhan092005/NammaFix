import { RIVAL_PLATFORM } from '../../config/rivalPlatform.js';
import { DIFFICULTY_MODES, INTERVIEW_QUESTIONS, SUPER_MOVE } from '../../config/interviewQuestions.js';
import { getSpottySvg } from '../../components/mascot/SpottyAvatar.js';
import { getClawExpression, getMrClawSvg } from '../../components/mascot/MrClawAvatar.js';
import { loadInterviewRecord, recordCompletedMatch } from './interviewStorage.js';

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createInterviewController({ container, onExit, onRewardChange }) {
  let phase = 'MENU'; // MENU | QUESTION_TYPING | ANSWERING | REACTING | WON | LOST
  let difficulty = 'NORMAL';
  let confidence = 100;
  let patience = 100;
  let round = 1;
  let wittyStreak = 0;
  let maxStreakInMatch = 0;
  let totalWittyAnswers = 0;
  let superAvailable = false;
  let superUsed = false;
  let gameStatus = 'playing';

  let questionPool = [];
  let currentQuestion = null;
  let currentOptions = [];
  let lastReactionByKey = {};
  let matchStartedAt = 0;
  let matchDurationSec = 0;
  let matchRecorded = false;
  let firstTimeUnlock = false;

  let typeTimer = null;
  let countdownTimer = null;
  let reactionTimer = null;
  let deadlineMs = 0;
  let totalDurationMs = 10000;

  let spottyFloatingDmg = '';
  let clawFloatingDmg = '';
  let spottyHitAnim = '';
  let clawHitAnim = '';
  let reactionDialogue = '';
  let answerRevealed = false;
  let chosenOptionId = null;

  function clearAllTimers() {
    clearInterval(typeTimer);
    clearInterval(countdownTimer);
    clearTimeout(reactionTimer);
    typeTimer = null;
    countdownTimer = null;
    reactionTimer = null;
  }

  function getSpottyInterviewMood() {
    if (phase === 'WON') return 'VICTORIOUS';
    if (phase === 'LOST') return 'DEFEATED';
    if (confidence >= 71) return 'CONFIDENT';
    if (confidence >= 31) return 'NERVOUS';
    return 'PANICKING';
  }

  function pickNonRepeatingReaction(key) {
    const pool = RIVAL_PLATFORM.reactions[key] || RIVAL_PLATFORM.reactions.SAFE;
    const prev = lastReactionByKey[key];
    const candidates = pool.filter((r) => r !== prev);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    lastReactionByKey[key] = chosen;
    return chosen;
  }

  function nextQuestionFromPool() {
    if (questionPool.length === 0) {
      questionPool = shuffle(INTERVIEW_QUESTIONS);
    }
    const q = questionPool.pop();
    let opts = shuffle(q.options);
    if (difficulty === 'EASY') {
      // Slightly friendlier visual ordering / unchanged classifications
      opts = q.options.slice().sort(() => Math.random() - 0.5);
    }
    currentQuestion = q;
    currentOptions = opts;
  }

  function startMatch() {
    clearAllTimers();
    confidence = 100;
    patience = 100;
    round = 1;
    wittyStreak = 0;
    maxStreakInMatch = 0;
    totalWittyAnswers = 0;
    superAvailable = false;
    superUsed = false;
    gameStatus = 'playing';
    matchRecorded = false;
    firstTimeUnlock = false;
    spottyFloatingDmg = '';
    clawFloatingDmg = '';
    spottyHitAnim = '';
    clawHitAnim = '';
    reactionDialogue = '';
    questionPool = shuffle(INTERVIEW_QUESTIONS);
    matchStartedAt = Date.now();
    beginRound();
  }

  function beginRound() {
    clearAllTimers();
    if (patience <= 0) {
      finishMatch(true);
      return;
    }
    if (confidence <= 0) {
      finishMatch(false);
      return;
    }

    phase = 'QUESTION_TYPING';
    answerRevealed = false;
    chosenOptionId = null;
    spottyFloatingDmg = '';
    clawFloatingDmg = '';
    spottyHitAnim = '';
    clawHitAnim = '';
    reactionDialogue = '';

    nextQuestionFromPool();
    render();

    const fullText =
      difficulty === 'HARD'
        ? `${currentQuestion.hardPrefix}${currentQuestion.question}`
        : currentQuestion.question;

    const qEl = container.querySelector('#arenaQuestionText');
    let idx = 0;
    typeTimer = setInterval(() => {
      idx += 1;
      if (qEl) qEl.textContent = fullText.slice(0, idx);
      if (idx >= fullText.length) {
        clearInterval(typeTimer);
        typeTimer = null;
        if (phase === 'QUESTION_TYPING') {
          phase = 'ANSWERING';
          const clawAvatar = container.querySelector('#arenaClawAvatar');
          if (clawAvatar) clawAvatar.classList.remove('is-talking');
          startCountdown();
        }
      }
    }, 18);
  }

  function startCountdown() {
    clearInterval(countdownTimer);
    const mode = DIFFICULTY_MODES[difficulty] || DIFFICULTY_MODES.NORMAL;
    totalDurationMs = mode.durationSec * 1000;
    deadlineMs = Date.now() + totalDurationMs;
    renderOptionsAndHud();

    countdownTimer = setInterval(() => {
      if (phase !== 'ANSWERING') {
        clearInterval(countdownTimer);
        return;
      }
      const remainingMs = Math.max(0, deadlineMs - Date.now());
      updateTimerDom(remainingMs);
      if (remainingMs <= 0) {
        clearInterval(countdownTimer);
        countdownTimer = null;
        handleTimeout();
      }
    }, 80);
  }

  function updateTimerDom(remainingMs) {
    const valEl = container.querySelector('#arenaTimerVal');
    const fillEl = container.querySelector('#arenaTimerFill');
    const sec = Math.ceil(remainingMs / 1000);
    const pct = Math.max(0, (remainingMs / totalDurationMs) * 100);
    const isWarn = sec <= 3 && remainingMs > 0;
    if (valEl) {
      valEl.textContent = `${sec}s`;
      valEl.classList.toggle('warning', isWarn);
    }
    if (fillEl) {
      fillEl.style.width = `${pct}%`;
      fillEl.classList.toggle('warning', isWarn);
    }
  }

  function handleAnswer(optId) {
    if (phase !== 'ANSWERING') return;
    clearInterval(countdownTimer);
    countdownTimer = null;
    phase = 'REACTING';
    answerRevealed = true;
    chosenOptionId = optId;

    const opt = currentOptions.find((o) => o.id === optId);
    if (!opt) return;

    if (opt.classification === 'WITTY') {
      wittyStreak += 1;
      totalWittyAnswers += 1;
      if (wittyStreak > maxStreakInMatch) maxStreakInMatch = wittyStreak;
      if (totalWittyAnswers >= SUPER_MOVE.requiredWitty && !superUsed) {
        superAvailable = true;
      }

      if (wittyStreak >= 3) {
        patience = clamp(patience - 50, 0, 100);
        clawFloatingDmg = 'COMBO ×2 (-50 PATIENCE)';
        clawHitAnim = 'hit-flash';
        reactionDialogue = `TRIPLE COMEBACK! ${pickNonRepeatingReaction('COMBO')}`;
        wittyStreak = 0;
      } else {
        patience = clamp(patience - 25, 0, 100);
        clawFloatingDmg = '-25 PATIENCE';
        clawHitAnim = 'hit-flash';
        reactionDialogue = pickNonRepeatingReaction('WITTY');
      }
    } else if (opt.classification === 'SAFE') {
      wittyStreak = 0;
      patience = clamp(patience - 10, 0, 100);
      clawFloatingDmg = '-10 PATIENCE';
      clawHitAnim = 'hit-shake';
      reactionDialogue = pickNonRepeatingReaction('SAFE');
    } else {
      // CRINGE
      wittyStreak = 0;
      confidence = clamp(confidence - 20, 0, 100);
      spottyFloatingDmg = '-20 CONFIDENCE';
      spottyHitAnim = 'hit-shake';
      reactionDialogue = pickNonRepeatingReaction('CRINGE');
    }

    scheduleNextOrEnd();
  }

  function handleTimeout() {
    if (phase !== 'ANSWERING') return;
    phase = 'REACTING';
    answerRevealed = true;
    wittyStreak = 0;
    confidence = clamp(confidence - 15, 0, 100);
    spottyFloatingDmg = 'TIMEOUT (-15 CONFIDENCE)';
    spottyHitAnim = 'hit-shake';
    reactionDialogue = pickNonRepeatingReaction('TIMEOUT');
    scheduleNextOrEnd();
  }

  function handleSuperMove() {
    if (phase !== 'ANSWERING' || !superAvailable || superUsed) return;
    clearInterval(countdownTimer);
    countdownTimer = null;
    phase = 'REACTING';
    superUsed = true;
    superAvailable = false;
    wittyStreak = 0;

    patience = clamp(patience - SUPER_MOVE.damage, 0, 100);
    clawFloatingDmg = `SUPER MOVE (-${SUPER_MOVE.damage} PATIENCE)`;
    clawHitAnim = 'hit-flash';
    reactionDialogue = `Spotty: "${SUPER_MOVE.spottyLine}" — Mr. Claw: "${pickNonRepeatingReaction('SUPER')}"`;
    scheduleNextOrEnd();
  }

  function scheduleNextOrEnd() {
    render();
    reactionTimer = setTimeout(() => {
      if (patience <= 0) {
        finishMatch(true);
      } else if (confidence <= 0) {
        finishMatch(false);
      } else {
        round += 1;
        beginRound();
      }
    }, 1500);
  }

  function finishMatch(won) {
    clearAllTimers();
    phase = won ? 'WON' : 'LOST';
    gameStatus = won ? 'WON' : 'LOST';
    matchDurationSec = Math.max(1, Math.round((Date.now() - matchStartedAt) / 1000));

    if (!matchRecorded) {
      matchRecorded = true;
      const res = recordCompletedMatch({
        won,
        difficulty,
        maxStreakInMatch,
        durationSec: matchDurationSec,
      });
      firstTimeUnlock = res.firstTimeUnlock;
      if (onRewardChange) onRewardChange(res.record);
    }

    render();
  }

  function onKeyDown(e) {
    if (phase !== 'ANSWERING') return;
    if (e.key === '1' || e.key === '2' || e.key === '3') {
      const idx = Number(e.key) - 1;
      if (currentOptions[idx]) {
        e.preventDefault();
        handleAnswer(currentOptions[idx].id);
      }
    }
  }

  document.addEventListener('keydown', onKeyDown);

  function renderOptionsAndHud() {
    const optionsEl = container.querySelector('#arenaOptions');
    const superBtn = container.querySelector('#arenaSuperBtn');
    const enabled = phase === 'ANSWERING';
    if (optionsEl) {
      optionsEl.querySelectorAll('button').forEach((btn) => {
        btn.disabled = !enabled;
      });
    }
    if (superBtn) {
      superBtn.disabled = !(enabled && superAvailable && !superUsed);
    }
  }

  function render() {
    const rec = loadInterviewRecord();
    const winRate = rec.totalMatches > 0 ? Math.round((rec.wins / rec.totalMatches) * 100) : 0;
    const spottyMood = getSpottyInterviewMood();
    const clawExpr = getClawExpression(patience);
    const outfit = rec.rewardUnlocked ? rec.selectedOutfit : 'detective';

    if (phase === 'MENU') {
      container.innerHTML = `
        <div class="interview-shell">
          <div class="arena-topbar">
            <div class="arena-brand">
              <span class="arena-brand-tag">${escapeHtml(RIVAL_PLATFORM.name)} &bull; ${escapeHtml(RIVAL_PLATFORM.tagline)}</span>
              <h2>Hire or Fire — Interview Showdown</h2>
            </div>
            <button type="button" id="exitInterviewBtn" class="btn btn-secondary btn-sm">Return to NammaFix</button>
          </div>

          <div class="arena-body">
            <div class="start-grid">
              <div>
                <h3 style="margin:0 0 8px;">Select Difficulty</h3>
                <div class="difficulty-list">
                  ${Object.values(DIFFICULTY_MODES)
                    .map(
                      (d) => `
                    <button type="button" class="diff-card ${difficulty === d.key ? 'selected' : ''}" data-diff="${d.key}">
                      <strong>${d.label} (${d.durationSec}s)</strong>
                      <div class="muted">${d.description}</div>
                    </button>
                  `
                    )
                    .join('')}
                </div>
                <div style="margin-top:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                  <button type="button" id="startMatchBtn" class="btn btn-civiccorp">Start Interview</button>
                  <span class="muted">Keys 1, 2, 3 also select replies.</span>
                </div>
              </div>

              <div>
                <h3 style="margin:0 0 8px;">Career Record</h3>
                <div class="record-grid">
                  <div class="record-tile"><span>Matches</span><strong>${rec.totalMatches}</strong></div>
                  <div class="record-tile"><span>Wins / Losses</span><strong>${rec.wins} / ${rec.losses}</strong></div>
                  <div class="record-tile"><span>Win Rate</span><strong>${winRate}%</strong></div>
                  <div class="record-tile"><span>Best Witty Streak</span><strong>${rec.highestWittyStreak}</strong></div>
                  <div class="record-tile"><span>Fastest Win</span><strong>${rec.fastestVictorySec ? `${rec.fastestVictorySec}s` : '—'}</strong></div>
                  <div class="record-tile"><span>Wins (E / N / H)</span><strong>${rec.winsByDifficulty.EASY}/${rec.winsByDifficulty.NORMAL}/${rec.winsByDifficulty.HARD}</strong></div>
                </div>
                <div style="margin-top:10px;" class="muted">
                  Reward: ${rec.rewardUnlocked ? '<strong>Employee of the Month Unlocked</strong>' : 'Win once to unlock Employee of the Month CEO outfit'}
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      container.querySelector('#exitInterviewBtn').addEventListener('click', onExit);
      container.querySelectorAll('[data-diff]').forEach((btn) => {
        btn.addEventListener('click', () => {
          difficulty = btn.dataset.diff;
          render();
        });
      });
      container.querySelector('#startMatchBtn').addEventListener('click', startMatch);
      return;
    }

    if (phase === 'WON' || phase === 'LOST') {
      const won = phase === 'WON';
      container.innerHTML = `
        <div class="interview-shell">
          <div class="arena-topbar">
            <div class="arena-brand">
              <span class="arena-brand-tag">${escapeHtml(RIVAL_PLATFORM.name)} &bull; Final Decision</span>
              <h2>${won ? "YOU'RE HIRED!" : "We'll get back to you…"}</h2>
            </div>
            <button type="button" id="exitInterviewBtn" class="btn btn-secondary btn-sm">Return to NammaFix</button>
          </div>
          <div class="arena-body">
            <div class="arena-stage">
              <div class="fighter-card fighter-spotty interactive-fighter" id="spottyFighterCard">
                <div class="fighter-avatar-stage">
                  <div id="arenaSpottyAvatar" class="fighter-avatar-3d facing-right mood-${spottyMood} ${won ? 'is-talking' : ''}">${getSpottySvg(spottyMood, outfit, { facing: 'right' })}</div>
                </div>
                <div class="fighter-name">Spotty (NammaFix)</div>
                <span class="fighter-mood-pill">${spottyMood}</span>
              </div>
              <div class="fighter-card fighter-claw interactive-fighter" id="clawFighterCard">
                <div class="fighter-avatar-stage">
                  <div id="arenaClawAvatar" class="fighter-avatar-3d facing-left ${!won ? 'is-talking' : ''}">${getMrClawSvg(clawExpr, { facing: 'left' })}</div>
                </div>
                <div class="fighter-name">Mr. Claw (CivicCorp)</div>
                <span class="fighter-mood-pill">${clawExpr}</span>
              </div>
            </div>

            <div class="end-screen">
              <h2 style="margin:0;">${won ? "YOU'RE HIRED!" : "We'll get back to you…"}</h2>
              <p style="margin:0;">${
                won
                  ? 'Spotty has officially survived the CivicCorp interview.'
                  : 'Corporate bureaucracy wins this round.'
              }</p>
              <div class="record-grid" style="width:100%;max-width:480px;">
                <div class="record-tile"><span>Rounds</span><strong>${round}</strong></div>
                <div class="record-tile"><span>Duration</span><strong>${matchDurationSec}s</strong></div>
                <div class="record-tile"><span>Total Witty Answers</span><strong>${totalWittyAnswers}</strong></div>
                <div class="record-tile"><span>Record</span><strong>${rec.wins}W - ${rec.losses}L</strong></div>
              </div>
              ${
                won
                  ? `<div class="arena-reaction" style="width:100%;max-width:520px;">
                      ${firstTimeUnlock ? 'NEW REWARD UNLOCKED: ' : 'Reward Active: '}
                      <strong>Employee of the Month</strong> — Golden badge, CEO suit &amp; Senior Civic Detective title on NammaFix!
                    </div>`
                  : ''
              }
              <div class="end-actions">
                <button type="button" id="rematchBtn" class="btn btn-civiccorp">Rematch</button>
                <button type="button" id="returnMainBtn" class="btn btn-secondary">Return to NammaFix</button>
              </div>
            </div>
          </div>
        </div>
      `;
      container.querySelector('#exitInterviewBtn').addEventListener('click', onExit);
      container.querySelector('#returnMainBtn').addEventListener('click', onExit);
      container.querySelector('#rematchBtn').addEventListener('click', startMatch);
      bindInteractiveMascots();
      return;
    }

    // Active gameplay: QUESTION_TYPING | ANSWERING | REACTING
    const mode = DIFFICULTY_MODES[difficulty] || DIFFICULTY_MODES.NORMAL;
    const superText = superUsed
      ? 'Super Move Used'
      : superAvailable
      ? `READY: ${SUPER_MOVE.name} (-${SUPER_MOVE.damage} Patience)`
      : `${SUPER_MOVE.name}: ${Math.min(totalWittyAnswers, SUPER_MOVE.requiredWitty)}/${SUPER_MOVE.requiredWitty}`;

    const fullQuestion =
      difficulty === 'HARD'
        ? `${currentQuestion.hardPrefix}${currentQuestion.question}`
        : currentQuestion.question;

    const spottyTalking = phase === 'REACTING' && Boolean(clawHitAnim);
    const clawTalking = phase === 'QUESTION_TYPING' || phase === 'REACTING';

    container.innerHTML = `
      <div class="interview-shell">
        <div class="arena-topbar">
          <div class="arena-brand">
            <span class="arena-brand-tag">${escapeHtml(RIVAL_PLATFORM.name)} &bull; ${mode.label} Mode (Locked)</span>
            <h2>NammaFix vs. CivicCorp — Word Battle</h2>
          </div>
          <button type="button" id="exitInterviewBtn" class="btn btn-secondary btn-sm">Exit to NammaFix</button>
        </div>

        <div class="arena-body">
          <div class="arena-meters">
            <div class="fighter-meter spotty-meter ${spottyHitAnim ? 'meter-hit' : ''}">
              <div class="meter-title-row">
                <span>SPOTTY'S CONFIDENCE</span>
                <span>${confidence}/100</span>
              </div>
              <div class="arena-meter-track">
                <div class="arena-meter-fill spotty-fill" style="width:${confidence}%"></div>
              </div>
            </div>

            <div class="vs-pill">
              <strong>VS</strong>
              <span>Round ${round}</span>
            </div>

            <div class="fighter-meter claw-meter ${clawHitAnim ? 'meter-hit' : ''}">
              <div class="meter-title-row">
                <span>MR. CLAW'S PATIENCE</span>
                <span>${patience}/100</span>
              </div>
              <div class="arena-meter-track">
                <div class="arena-meter-fill claw-fill" style="width:${patience}%"></div>
              </div>
            </div>
          </div>

          <div class="arena-stage">
            <div class="fighter-card fighter-spotty interactive-fighter" id="spottyFighterCard" title="Click Spotty to wave!">
              ${spottyFloatingDmg ? `<div class="floating-dmg">${escapeHtml(spottyFloatingDmg)}</div>` : ''}
              <div class="fighter-avatar-stage">
                <div id="arenaSpottyAvatar" class="fighter-avatar-3d facing-right mood-${spottyMood} ${spottyHitAnim} ${spottyTalking ? 'is-talking' : ''}">${getSpottySvg(spottyMood, outfit, { facing: 'right' })}</div>
              </div>
              <div class="fighter-name">Spotty (NammaFix)</div>
              <span class="fighter-mood-pill">${spottyMood}</span>
            </div>

            <div class="fighter-card fighter-claw interactive-fighter" id="clawFighterCard" title="Click Mr. Claw">
              ${clawFloatingDmg ? `<div class="floating-dmg">${escapeHtml(clawFloatingDmg)}</div>` : ''}
              <div class="fighter-avatar-stage">
                <div id="arenaClawAvatar" class="fighter-avatar-3d facing-left mood-${clawExpr} ${clawHitAnim} ${clawTalking ? 'is-talking' : ''}">${getMrClawSvg(clawExpr, { facing: 'left' })}</div>
              </div>
              <div class="fighter-name">Mr. Claw (CivicCorp)</div>
              <span class="fighter-mood-pill">${clawExpr}</span>
            </div>
          </div>

          <div class="arena-hud">
            <div class="hud-box">
              <span class="hud-label">Witty Combo ${wittyStreak === 2 ? '<span class="combo-banner">NEXT = ×2!</span>' : ''}</span>
              <div class="combo-dots">
                <span class="combo-dot ${wittyStreak >= 1 ? 'filled' : ''}"></span>
                <span class="combo-dot ${wittyStreak >= 2 ? 'filled' : ''}"></span>
                <span class="combo-dot ${wittyStreak >= 3 ? 'filled' : ''}"></span>
              </div>
            </div>

            <div class="hud-box">
              <span class="hud-label">Counter-Question</span>
              <button type="button" id="arenaSuperBtn" class="super-move-btn" ${
                phase === 'ANSWERING' && superAvailable && !superUsed ? '' : 'disabled'
              }>${escapeHtml(superText)}</button>
            </div>

            <div class="hud-box">
              <div class="timer-row">
                <span class="hud-label" style="margin:0;">Countdown</span>
                <span id="arenaTimerVal" class="timer-value">${mode.durationSec}s</span>
              </div>
              <div class="timer-track">
                <div id="arenaTimerFill" class="timer-fill" style="width:100%"></div>
              </div>
            </div>
          </div>

          <div class="arena-question">
            <span id="arenaQuestionText">${phase === 'QUESTION_TYPING' ? '' : escapeHtml(fullQuestion)}</span>
          </div>

          <div class="arena-reaction ${reactionDialogue ? '' : 'hidden'}">
            <strong>Mr. Claw:</strong> ${escapeHtml(reactionDialogue)}
          </div>

          <div id="arenaOptions" class="arena-options">
            ${currentOptions
              .map((opt, idx) => {
                const revealCls = answerRevealed ? `reveal-${opt.classification}` : '';
                const tag = answerRevealed
                  ? ` [${opt.classification}${opt.id === chosenOptionId ? ' • YOUR PICK' : ''}]`
                  : '';
                return `
                  <button
                    type="button"
                    class="arena-option-btn ${revealCls}"
                    data-opt-id="${opt.id}"
                    ${phase === 'ANSWERING' ? '' : 'disabled'}
                  >
                    <span class="opt-key">${idx + 1}</span>
                    <span>${escapeHtml(opt.text)}${escapeHtml(tag)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelector('#exitInterviewBtn').addEventListener('click', onExit);
    container.querySelectorAll('[data-opt-id]').forEach((btn) => {
      btn.addEventListener('click', () => handleAnswer(btn.dataset.optId));
    });
    const superBtn = container.querySelector('#arenaSuperBtn');
    if (superBtn) superBtn.addEventListener('click', handleSuperMove);

    bindInteractiveMascots();
  }

  const SPOTTY_QUIPS = [
    "Hoot! Don't blink—we've got Bengaluru potholes to defend!",
    'Holding my magnifying glass steady. Give me a witty answer!',
    'Mr. Claw hates facts. Let us hit him with photo evidence!',
  ];
  const CLAW_QUIPS = [
    'Do not poke upper management without a calendar invite.',
    'Keep clicking me and I will schedule a 3-hour sync.',
    'My suit costs more than your entire pothole budget.',
  ];

  function bindInteractiveMascots() {
    const spottyCard = container.querySelector('#spottyFighterCard');
    const clawCard = container.querySelector('#clawFighterCard');

    const attachQuip = (card, avatarSel, quips) => {
      if (!card) return;
      card.addEventListener('click', () => {
        const avatar = card.querySelector(avatarSel);
        if (avatar) {
          avatar.classList.add('is-poked', 'is-talking');
          setTimeout(() => avatar.classList.remove('is-poked', 'is-talking'), 1100);
        }
        let quipEl = card.querySelector('.fighter-quip');
        if (!quipEl) {
          quipEl = document.createElement('div');
          quipEl.className = 'fighter-quip';
          card.appendChild(quipEl);
        }
        quipEl.textContent = quips[Math.floor(Math.random() * quips.length)];
        clearTimeout(card._quipTimer);
        card._quipTimer = setTimeout(() => quipEl.remove(), 1800);
      });
    };

    attachQuip(spottyCard, '#arenaSpottyAvatar', SPOTTY_QUIPS);
    attachQuip(clawCard, '#arenaClawAvatar', CLAW_QUIPS);
  }

  render();

  return {
    destroy() {
      clearAllTimers();
      document.removeEventListener('keydown', onKeyDown);
    },
  };
}
