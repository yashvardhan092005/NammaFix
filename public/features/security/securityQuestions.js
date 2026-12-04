export const SECURITY_QUESTIONS = [
  {
    id: 'sec1',
    question: 'I appear on roads, swallow tyres and make drivers question their life choices. What am I?',
    accepted: ['pothole', 'a pothole', 'potholes'],
  },
  {
    id: 'sec2',
    question: 'I stand beside the road and light your way at night. When I stop working, you report me. What am I?',
    accepted: ['streetlight', 'street light', 'street lamp', 'streetlamp'],
  },
  {
    id: 'sec3',
    question: 'I collect waste, but when I become too full, the whole neighbourhood complains. What am I?',
    accepted: ['garbage bin', 'dustbin', 'trash bin', 'waste bin', 'bin'],
  },
  {
    id: 'sec4',
    question: 'What action lets citizens increase community support for an existing NammaFix report?',
    accepted: ['upvote', 'upvoting', 'vote'],
  },
  {
    id: 'sec5',
    question: 'What status means a reported civic problem has been successfully resolved?',
    accepted: ['fixed', 'resolved'],
  },
  {
    id: 'sec6',
    question: 'I show the locations of neighbourhood problems using markers and coordinates. What am I?',
    accepted: ['map', 'interactive map'],
  },
];

export const REJECTION_LINES = [
  'Suspicious. Very suspicious.',
  'Are you secretly working for CivicCorp?',
  'Even a pothole knows the answer to that.',
  'Your civic detective license is under review.',
  'Nice try, undercover fox.',
  'Access denied. My sunglasses have detected nonsense.',
];

export const WELCOME_LINES = [
  "Welcome, detective. You're clearly not a fox.",
  'Access granted! Go fix something.',
  'Your civic intelligence has been verified.',
  'Proceed. The potholes are waiting.',
];

export function normalizeSecurityAnswer(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isSecurityAnswerCorrect(questionObj, rawInput) {
  const normalized = normalizeSecurityAnswer(rawInput);
  if (!normalized) return false;
  return questionObj.accepted.some((alias) => normalizeSecurityAnswer(alias) === normalized);
}
