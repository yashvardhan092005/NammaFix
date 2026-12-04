export const CHALLENGE_CONFIG = {
  hostileTakeoverEnabled: true,
  securityGateEnabled: true,
  takeoverMinDelayMs: 30000,
  takeoverMaxDelayMs: 60000,
  destructionDurationMs: 5000,
  restoreDurationMs: 2200,
  lockoutDurationSec: 15,
  maxWrongAttempts: 3,
  secretRescueWord: 'FIX',
  storageKeys: {
    gatePassed: 'nammafix.bouncer.passed.v1',
    gateLockoutUntil: 'nammafix.bouncer.lockoutUntil.v1',
    takeoverTriggered: 'nammafix.takeover.triggered.v1',
    takeoverDeadline: 'nammafix.takeover.deadline.v1',
    civicDefenderUnlocked: 'nammafix.achievement.civicDefender.v1',
  },
};
