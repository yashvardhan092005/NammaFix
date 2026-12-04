import { getSpottySvg, renderSpottyInto } from './components/mascot/SpottyAvatar.js';
import { renderMascotRewardBadge } from './components/mascot/MascotRewardBadge.js';
import { createInterviewController } from './features/interview/interviewController.js';
import { loadInterviewRecord, toggleSpottyOutfit } from './features/interview/interviewStorage.js';
import { createChallengeController } from './context/ChallengeController.js';
import { initRoastMyForm } from './features/roast/roastForm.js';

// ===== 1. SPOTTY STATE, MOODS & ERA =====
const initialRecord = loadInterviewRecord();

const spottyState = {
  mood: 'HAPPY',
  moodOverride: null,
  roastSmugLocked: false,
  era: 'now',
  lastCommentAt: 0,
  lastLineByAction: {},
  bubbleTimer: null,
  typewriterTimer: null,
  idleTimer: null,
  inviteTimer: null,
  runawayCount: 0,
  inInterview: false,
  rewardUnlocked: initialRecord.rewardUnlocked,
  selectedOutfit: initialRecord.selectedOutfit,
};

let interviewController = null;
let challengeController = null;

const dom = {
  headerSlot: document.getElementById('spottyMascotSlot'),
  avatar3d: document.getElementById('spotty3dAvatar'),
  moodBadge: document.getElementById('spottyMoodBadge'),
  roleLabel: document.getElementById('spottyRoleLabel'),
  rewardSlot: document.getElementById('spottyRewardSlot'),
  bubble: document.getElementById('spottyBubble'),
  crown: document.getElementById('spottyCrown'),
  widget: document.getElementById('spottyWidget'),
  mainAppView: document.getElementById('mainAppView'),
  interviewPageRoot: document.getElementById('interviewPageRoot'),
  reportBtn: document.getElementById('openReportBtn'),
  interviewBtn: document.getElementById('openInterviewBtn'),
  inviteStartBtn: document.getElementById('inviteStartInterviewBtn'),
  ledgerBtn: document.getElementById('openLedgerBtn'),
  ledgerModal: document.getElementById('ledgerModal'),
  ledgerBody: document.getElementById('ledgerBody'),
};

function currentOutfit() {
  return spottyState.rewardUnlocked ? spottyState.selectedOutfit : 'detective';
}

function syncRewardUI(record) {
  spottyState.rewardUnlocked = record.rewardUnlocked;
  spottyState.selectedOutfit = record.selectedOutfit;

  if (dom.roleLabel) {
    dom.roleLabel.textContent = record.rewardUnlocked ? 'Senior Civic Detective' : 'Civic Detective';
  }
  if (dom.crown) {
    dom.crown.classList.toggle('hidden', !record.rewardUnlocked);
  }
  renderMascotRewardBadge(dom.rewardSlot, {
    rewardUnlocked: record.rewardUnlocked,
    selectedOutfit: record.selectedOutfit,
    onToggleOutfit: () => {
      const updated = toggleSpottyOutfit();
      syncRewardUI(updated);
      renderSpottyAvatar('anim-spin');
      say(
        updated.selectedOutfit === 'corporate'
          ? 'Senior Civic Detective reporting for duty in CEO formalwear!'
          : 'Back in the classic detective hat. Let us inspect some potholes!',
        true
      );
    },
  });
}

function activeMood() {
  if (spottyState.moodOverride) return spottyState.moodOverride;
  if (spottyState.roastSmugLocked) return 'SMUG';
  return spottyState.mood;
}

function renderSpottyAvatar(animClass = 'anim-bounce') {
  const outfit = currentOutfit();
  const displayMood = activeMood();
  if (dom.headerSlot) dom.headerSlot.innerHTML = getSpottySvg(displayMood, outfit);
  renderSpottyInto(dom.avatar3d, displayMood, outfit, animClass);

  if (dom.moodBadge) {
    dom.moodBadge.textContent = displayMood;
    dom.moodBadge.className = `spotty-mood-badge mood-${displayMood.replace(/\s+/g, '-')}`;
  }
}

function setMood(newMood, animClass = 'anim-bounce') {
  if (spottyState.inInterview || spottyState.moodOverride || spottyState.roastSmugLocked) return;
  if (spottyState.mood === newMood) return;
  spottyState.mood = newMood;
  renderSpottyAvatar(animClass);
}

// ===== 2. COMMENTATOR ENGINE (Drop 1 + Mood + Era) =====
const ACTION_LINES = {
  click: {
    HAPPY: [
      'Ooh, decisive click! Investigating that civic clue!',
      'Click logged. Spotty is on the case!',
    ],
    BORED: [
      'Oh look, you finally clicked something. Proud of you.',
      'A click! My owl feathers almost fell asleep waiting.',
    ],
    ANNOYED: [
      'Stop poking buttons and fix a pothole already.',
      'Click, click, click… my patience meter is dropping.',
    ],
  },
  scroll: {
    HAPPY: [
      'All the way to the bottom! Thorough detective work!',
      'You scrolled to the end—no pothole escapes your eyes!',
    ],
    BORED: [
      'Hit rock bottom? Same, honestly.',
      'Nothing more down here except forgotten promises.',
    ],
    ANNOYED: [
      'Congrats, you found the footer. Happy now?',
      'Scrolling won’t fill the pothole, friend.',
    ],
  },
  input: {
    HAPPY: [
      'Ooh, typing details! Precision makes repairs faster!',
      'Searching Bengaluru like a true civic detective!',
    ],
    BORED: [
      'Searching for your dignity too, or just a pothole?',
      'Typing at 2 words per minute… I have all night.',
    ],
    ANNOYED: [
      'Type faster, the streetlight isn’t fixing itself.',
      'Yes, yes, put it in the box.',
    ],
  },
  hover: {
    HAPPY: [
      'Inspecting the evidence! Let me grab my magnifying glass!',
      'Zooming in with owl-vision. Sharp eye!',
    ],
    BORED: [
      'Staring at a pothole photo won’t patch it.',
      'Yep. Still looks broken.',
    ],
    ANNOYED: [
      'Stop hovering and upvote it already!',
      'Are you admiring the asphalt texture?',
    ],
  },
  copy: {
    HAPPY: [
      'Copied to clipboard! Spread the civic awareness!',
      'Taking notes? True detective energy!',
    ],
    BORED: [
      'Ctrl+C, the peak of human productivity.',
      'Copy-pasting like it’s a 2 AM assignment.',
    ],
    ANNOYED: [
      'Don’t copy my lines, write your own!',
      'Clipboard theft detected. Hoot.',
    ],
  },
  idle: [
    'Hello? Did you fall into a pothole? Move your mouse!',
    '15 seconds of silence… I’m starting to count streetlamp bugs.',
  ],
  missed: [
    'YOU CAME BACK! I thought you left me for CivicCorp!',
    'Missed you! Did the other tab have an owl detective? Doubt it.',
  ],
  invite: [
    'Psst! CivicCorp is hiring—click "Interview Showdown" to back me up!',
    'Mr. Claw thinks he can out-talk NammaFix. Care to test him in Interview Showdown?',
  ],
  runaway: [
    'Whoa! Too slow! Catch the Report button first!',
    'Nope! Commitment issues—try again!',
    'Almost! One more chase and I’ll behave!',
  ],
  runawayGiveUp: 'Fine. You win.',
};

const ERA_PREFIX = {
  1999: '[56k Dial-Up] ',
  2010: '[Web 2.0] ',
  2077: '[NEURAL-SCAN] ',
  now: '',
};

function say(text, force = false) {
  if (spottyState.inInterview || (challengeController && challengeController.isBlockedForIdle())) return;
  if (spottyState.roastSmugLocked && !force) return;
  const now = Date.now();
  if (!force && now - spottyState.lastCommentAt < 2000) return;
  spottyState.lastCommentAt = now;

  clearInterval(spottyState.typewriterTimer);
  const prefix = ERA_PREFIX[spottyState.era] || '';
  dom.bubble.textContent = prefix + text;
  dom.bubble.classList.remove('hidden');

  clearTimeout(spottyState.bubbleTimer);
  spottyState.bubbleTimer = setTimeout(() => {
    if (!spottyState.roastSmugLocked) {
      dom.bubble.classList.add('hidden');
    }
  }, 3000);
}

function sayTypewriter(text, keepOpen = false) {
  if (spottyState.inInterview || (challengeController && challengeController.isBlockedForIdle())) return;
  clearInterval(spottyState.typewriterTimer);
  clearTimeout(spottyState.bubbleTimer);

  const fullText = (ERA_PREFIX[spottyState.era] || '') + text;
  dom.bubble.textContent = '';
  dom.bubble.classList.remove('hidden');

  let i = 0;
  spottyState.typewriterTimer = setInterval(() => {
    i += 1;
    dom.bubble.textContent = fullText.slice(0, i);
    if (i >= fullText.length) {
      clearInterval(spottyState.typewriterTimer);
      spottyState.typewriterTimer = null;
      if (!keepOpen) {
        spottyState.bubbleTimer = setTimeout(() => {
          dom.bubble.classList.add('hidden');
        }, 3500);
      }
    }
  }, 18);
}

function commentFor(action) {
  if (spottyState.inInterview || spottyState.roastSmugLocked) return;
  const group = ACTION_LINES[action];
  if (!group) return;
  const pool = Array.isArray(group) ? group : group[spottyState.mood] || group.HAPPY;
  const prev = spottyState.lastLineByAction[action];
  const choices = pool.filter((l) => l !== prev);
  const chosen = choices[Math.floor(Math.random() * choices.length)] || pool[0];
  spottyState.lastLineByAction[action] = chosen;
  say(chosen);
}

// Drop 1 listeners
document.addEventListener('click', (e) => {
  if (!spottyState.inInterview && e.target.closest('button, a')) commentFor('click');
});

window.addEventListener('scroll', () => {
  if (!spottyState.inInterview && window.innerHeight + window.scrollY >= document.body.offsetHeight - 20) {
    commentFor('scroll');
  }
});

document.addEventListener('input', (e) => {
  if (!spottyState.inInterview && e.target.matches('input, textarea')) commentFor('input');
});

document.addEventListener('mouseover', (e) => {
  if (!spottyState.inInterview && e.target.closest('.issue-thumb, .before-after-card img, #issuesMap')) {
    commentFor('hover');
  }
});

document.addEventListener('copy', () => {
  if (!spottyState.inInterview) commentFor('copy');
});

// ===== 3. RUNAWAY BUTTON (Drop 1 + Drop 2 ANNOYED) =====
if (dom.reportBtn) {
  dom.reportBtn.addEventListener('mouseenter', () => {
    if (spottyState.inInterview) return;
    if (spottyState.runawayCount < 3) {
      const dx = (Math.random() > 0.5 ? 1 : -1) * (50 + Math.random() * 70);
      const dy = (Math.random() > 0.5 ? 1 : -1) * (15 + Math.random() * 25);
      dom.reportBtn.style.transform = `translate(${dx}px, ${dy}px)`;
      setMood('ANNOYED', 'anim-shake');
      say(ACTION_LINES.runaway[spottyState.runawayCount], true);
      spottyState.runawayCount += 1;
    } else if (spottyState.runawayCount === 3) {
      dom.reportBtn.style.transform = 'translate(0, 0)';
      say(ACTION_LINES.runawayGiveUp, true);
      spottyState.runawayCount += 1;
    }
  });

  dom.reportBtn.addEventListener('click', () => {
    dom.reportBtn.style.transform = 'translate(0, 0)';
  });
}

// ===== 4. IDLE & TAB SWITCH MOODS (Drop 2) =====
function resetIdleTimer() {
  clearTimeout(spottyState.idleTimer);
  if (
    spottyState.inInterview ||
    spottyState.roastSmugLocked ||
    (challengeController && challengeController.isBlockedForIdle())
  ) {
    return;
  }
  if (spottyState.mood === 'BORED') {
    setMood('HAPPY', 'anim-bounce');
  }
  spottyState.idleTimer = setTimeout(() => {
    if (
      !spottyState.inInterview &&
      !spottyState.roastSmugLocked &&
      !(challengeController && challengeController.isBlockedForIdle())
    ) {
      setMood('BORED', 'anim-bounce');
      commentFor('idle');
    }
  }, 15000);
}

['mousemove', 'keydown', 'scroll'].forEach((evt) => {
  window.addEventListener(evt, resetIdleTimer, { passive: true });
});

document.addEventListener('visibilitychange', () => {
  const blocked = challengeController && challengeController.isBlockedForIdle();
  if (!document.hidden && !spottyState.inInterview && !blocked && !spottyState.roastSmugLocked) {
    setMood('MISSED YOU', 'anim-spin');
    commentFor('missed');
    setTimeout(() => {
      const stillBlocked = challengeController && challengeController.isBlockedForIdle();
      if (!spottyState.inInterview && !stillBlocked && !spottyState.roastSmugLocked && spottyState.mood === 'MISSED YOU') {
        setMood('HAPPY', 'anim-bounce');
      }
    }, 4500);
  }
});

// ===== 5. THE TIME MACHINE =====
const ERA_GREETING = {
  1999: 'Hold on, this pothole map is loading on 56k dial-up…',
  2010: 'Whoa, check out these glossy Web 2.0 gradients!',
  2077: 'Cyber-owl online. Scanning Bengaluru Sector-80 for anomalies.',
  now: 'Back to the present! Clean, fast, modern NammaFix.',
};

document.querySelectorAll('.tm-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const era = btn.dataset.era;
    spottyState.era = era;
    document.body.classList.remove('era-1999', 'era-2010', 'era-2077');
    if (era !== 'now') document.body.classList.add(`era-${era}`);
    document.querySelectorAll('.tm-btn').forEach((b) => b.classList.toggle('active', b === btn));
    say(ERA_GREETING[era] || ERA_GREETING.now, true);
    renderSpottyAvatar('anim-spin');
  });
});

// ===== 6. /interview ROUTE & SHOWDOWN INTEGRATION (DROP 3) =====
function openInterviewRoute(pushUrl = true) {
  if (spottyState.inInterview) return;
  spottyState.inInterview = true;
  spottyState.roastSmugLocked = false;
  clearTimeout(spottyState.idleTimer);
  clearTimeout(spottyState.bubbleTimer);
  clearInterval(spottyState.typewriterTimer);

  if (pushUrl && window.location.pathname !== '/interview') {
    window.history.pushState({ view: 'interview' }, '', '/interview');
  }

  dom.mainAppView.classList.add('hidden');
  dom.widget.classList.add('hidden');
  dom.interviewPageRoot.classList.remove('hidden');

  if (interviewController) {
    interviewController.destroy();
  }
  interviewController = createInterviewController({
    container: dom.interviewPageRoot,
    onExit: () => exitInterviewRoute(true),
    onRewardChange: (record) => {
      syncRewardUI(record);
      renderSpottyAvatar();
    },
  });
}

function exitInterviewRoute(pushUrl = true) {
  if (interviewController) {
    interviewController.destroy();
    interviewController = null;
  }

  spottyState.inInterview = false;
  spottyState.mood = 'HAPPY';

  if (pushUrl && window.location.pathname === '/interview') {
    window.history.pushState({ view: 'main' }, '', '/');
  }

  dom.interviewPageRoot.classList.add('hidden');
  dom.interviewPageRoot.innerHTML = '';
  dom.mainAppView.classList.remove('hidden');
  dom.widget.classList.remove('hidden');

  syncRewardUI(loadInterviewRecord());
  renderSpottyAvatar('anim-bounce');
  resetIdleTimer();
  window.dispatchEvent(new Event('resize'));
  if (challengeController) challengeController.onExitInterview();
}

if (dom.interviewBtn) {
  dom.interviewBtn.addEventListener('click', () => openInterviewRoute(true));
}
if (dom.inviteStartBtn) {
  dom.inviteStartBtn.addEventListener('click', () => openInterviewRoute(true));
}

window.addEventListener('popstate', () => {
  if (window.location.pathname === '/interview') {
    openInterviewRoute(false);
  } else if (spottyState.inInterview) {
    exitInterviewRoute(false);
  }
});

// ===== 7. THE FEEDBACK LEDGER (DROP 5) =====
const RAW_FEEDBACK = [
  'III;1796235900;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLW93bC8xMjA=;Used it at 2 AM. It judged me silently. Still useful.',
  'IV;1795870800;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLW1vbS8xMjA=;My mom found this site. Now she uses it more than me.',
  'V;1796262600;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLWJvc3MvMTIw;Found what I needed faster than my excuses.',
  'II;1795967100;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLXNwaW4vMTIw;.won sdneirf tseb era I dna rennips gnidaol ehT',
  "V;1796112600;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLWVuZW15LzEyMA==;Recommended it to my enemies. Now they're productive.",
];

const ROMAN_MAP = { I: 1, II: 2, III: 3, IV: 4, V: 5 };

function decodeFeedbackLedger() {
  return RAW_FEEDBACK.map((line) => {
    const [roman, tsStr, b64Photo, rawComment] = line.split(';');
    const rating = ROMAN_MAP[roman] || 3;
    const timestamp = Number(tsStr);
    const photoUrl = atob(b64Photo);
    const comment = rawComment.startsWith('.') ? rawComment.split('').reverse().join('') : rawComment;
    const istDate = new Date(timestamp * 1000).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    let reaction = 'Hoot! Fair review—we will keep polishing Bengaluru!';
    if (rating >= 5) reaction = '5 stars! Spotty is doing a victory wing-flap!';
    else if (rating === 4) reaction = 'Tell your mom Spotty says hi and thanks for reporting!';
    else if (rating <= 2) reaction = 'Oof, 2 stars. Upgrading our owl-speed servers right now!';

    return { rating, timestamp, istDate, photoUrl, comment, reaction };
  }).sort((a, b) => b.timestamp - a.timestamp);
}

function openFeedbackLedger() {
  const entries = decodeFeedbackLedger();
  const avg = entries.reduce((s, e) => s + e.rating, 0) / entries.length;
  const avgPct = Math.round((avg / 5) * 100);

  if (avg >= 4) setMood('HAPPY', 'anim-bounce');
  else if (avg >= 3) setMood('NEUTRAL', 'anim-bounce');
  else setMood('SAD', 'anim-shake');

  dom.ledgerBody.innerHTML = `
    <div class="ledger-summary">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>Average Rating: ${avg.toFixed(1)} / 5.0</strong>
        <span class="ledger-stars">${'★'.repeat(Math.round(avg))}${'☆'.repeat(5 - Math.round(avg))}</span>
      </div>
      <div class="avg-bar-track"><div class="avg-bar-fill" style="width:${avgPct}%"></div></div>
      <small class="muted">Spotty's mood shifted to <strong>${spottyState.mood}</strong> based on the ${avg.toFixed(1)} average.</small>
    </div>
    ${entries
      .map(
        (item) => `
      <article class="ledger-card">
        <img class="ledger-avatar" src="${item.photoUrl}" alt="Reviewer avatar" />
        <div style="flex:1;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="ledger-stars">${'★'.repeat(item.rating)}${'☆'.repeat(5 - item.rating)}</span>
            <small class="muted">${item.istDate} IST</small>
          </div>
          <p style="margin:6px 0 0;">${item.comment}</p>
          <div class="ledger-reaction"><strong>Spotty:</strong> ${item.reaction}</div>
        </div>
      </article>
    `
      )
      .join('')}
  `;

  dom.ledgerModal.classList.remove('hidden');
}

if (dom.ledgerBtn) {
  dom.ledgerBtn.addEventListener('click', openFeedbackLedger);
}

// ===== BOOT =====
const roastFormApi = initRoastMyForm({
  container: document.getElementById('roastFormSection'),
  onRoast: (roastMsg) => {
    spottyState.roastSmugLocked = true;
    clearTimeout(spottyState.idleTimer);
    renderSpottyAvatar('anim-bounce');
    sayTypewriter(roastMsg, true);
  },
  onValidSubmit: (compliment) => {
    spottyState.roastSmugLocked = false;
    spottyState.mood = 'HAPPY';
    renderSpottyAvatar('anim-spin');
    sayTypewriter(compliment, false);
    resetIdleTimer();
  },
  onClearForm: () => {
    if (spottyState.roastSmugLocked) {
      spottyState.roastSmugLocked = false;
      spottyState.mood = 'HAPPY';
      renderSpottyAvatar('anim-bounce');
      dom.bubble.classList.add('hidden');
      resetIdleTimer();
    }
  },
});

challengeController = createChallengeController({
  securityRoot: document.getElementById('securityGateRoot'),
  takeoverRoot: document.getElementById('takeoverOverlayRoot'),
  restoredBannerEl: document.getElementById('restoredBanner'),
  demoBarEl: document.getElementById('challengeDemoBar'),
  getOutfit: currentOutfit,
  isInInterview: () => spottyState.inInterview,
  onOpenInterview: () => openInterviewRoute(true),
  onJumpToRoast: () => roastFormApi && roastFormApi.focusFirst(),
  onMoodOverride: (overrideMood) => {
    spottyState.moodOverride = overrideMood;
    if (!overrideMood) {
      spottyState.mood = 'HAPPY';
      resetIdleTimer();
    }
    renderSpottyAvatar(overrideMood === 'SCARED' ? 'anim-shake' : 'anim-bounce');
  },
  onSpottySay: (msg, force) => say(msg, force),
  onUnlockDefender: () => {
    syncRewardUI(loadInterviewRecord());
  },
});

syncRewardUI(initialRecord);
renderSpottyAvatar('anim-bounce');
resetIdleTimer();

// Occasional speech-bubble invitation to the CivicCorp interview
spottyState.inviteTimer = setInterval(() => {
  if (!spottyState.inInterview && !(challengeController && challengeController.isBlockedForIdle()) && Math.random() < 0.45) {
    commentFor('invite');
  }
}, 28000);

if (window.location.pathname === '/interview') {
  openInterviewRoute(false);
} else if (!(challengeController && challengeController.isBlockedForIdle())) {
  say('Hoot! I am Spotty, Civic Detective. Report a pothole or challenge CivicCorp!', true);
}
