const STORAGE_KEY = 'nammafix.interview.v1';

const DEFAULT_RECORD = {
  totalMatches: 0,
  wins: 0,
  losses: 0,
  highestWittyStreak: 0,
  fastestVictorySec: null,
  winsByDifficulty: {
    EASY: 0,
    NORMAL: 0,
    HARD: 0,
  },
  rewardUnlocked: false,
  selectedOutfit: 'detective',
};

export function loadInterviewRecord() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_RECORD);
    const parsed = JSON.parse(raw);
    return {
      totalMatches: Number(parsed.totalMatches) || 0,
      wins: Number(parsed.wins) || 0,
      losses: Number(parsed.losses) || 0,
      highestWittyStreak: Number(parsed.highestWittyStreak) || 0,
      fastestVictorySec:
        typeof parsed.fastestVictorySec === 'number' && parsed.fastestVictorySec >= 0
          ? parsed.fastestVictorySec
          : null,
      winsByDifficulty: {
        EASY: Number(parsed.winsByDifficulty?.EASY) || 0,
        NORMAL: Number(parsed.winsByDifficulty?.NORMAL) || 0,
        HARD: Number(parsed.winsByDifficulty?.HARD) || 0,
      },
      rewardUnlocked: Boolean(parsed.rewardUnlocked),
      selectedOutfit: parsed.selectedOutfit === 'corporate' && parsed.rewardUnlocked ? 'corporate' : 'detective',
    };
  } catch {
    return structuredClone(DEFAULT_RECORD);
  }
}

export function saveInterviewRecord(record) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function recordCompletedMatch({ won, difficulty, maxStreakInMatch, durationSec }) {
  const rec = loadInterviewRecord();
  rec.totalMatches += 1;
  if (maxStreakInMatch > rec.highestWittyStreak) {
    rec.highestWittyStreak = maxStreakInMatch;
  }

  let firstTimeUnlock = false;
  if (won) {
    rec.wins += 1;
    if (rec.winsByDifficulty[difficulty] !== undefined) {
      rec.winsByDifficulty[difficulty] += 1;
    }
    if (rec.fastestVictorySec === null || durationSec < rec.fastestVictorySec) {
      rec.fastestVictorySec = Math.max(1, Math.round(durationSec));
    }
    if (!rec.rewardUnlocked) {
      rec.rewardUnlocked = true;
      rec.selectedOutfit = 'corporate';
      firstTimeUnlock = true;
    }
  } else {
    rec.losses += 1;
  }

  saveInterviewRecord(rec);
  return { record: rec, firstTimeUnlock };
}

export function toggleSpottyOutfit() {
  const rec = loadInterviewRecord();
  if (!rec.rewardUnlocked) return rec;
  rec.selectedOutfit = rec.selectedOutfit === 'corporate' ? 'detective' : 'corporate';
  saveInterviewRecord(rec);
  return rec;
}
