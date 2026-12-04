# NammaFix Architecture

## Backend (`server.js`, `data/store.js`)
- Express 5 server serving static assets from `public/` and JSON persistence in `data/issues.json`.
- Routes:
  - `GET /` & `GET /interview` — Serves the SPA entrypoint (`public/index.html`).
  - `GET /api/health`, `GET /api/stats`, `GET /api/issues`, `GET /api/issues/:id`, `POST /api/issues`, `POST /api/issues/:id/upvote`, `PATCH /api/issues/:id/status`.
  - `POST /api/staff/login`, `GET /api/staff/me`, `POST /api/staff/logout` (`x-staff-token` auth + required `afterPhoto` for `Fixed`).

## Frontend Modules (`public/`)
- `app.js` — Core civic reporting UI, Bengaluru Leaflet map, filters, interactive stat summary drawer, and staff login workflow.
- `spotty.js` — Drop 1 commentator & runaway button, Drop 2 3D mood system, Time Machine switcher, Feedback Ledger decoder, and `/interview` route integration.
- `config/rivalPlatform.js` — Reusable **CivicCorp** & **Mr. Claw** metadata and reaction lines.
- `config/interviewQuestions.js` — 12-question bank, difficulty presets (`EASY`, `NORMAL`, `HARD`), and `Counter-Question` super-move config.
- `components/mascot/SpottyAvatar.js` — Shared Spotty SVG component supporting Drop 2 moods, Drop 3 interview moods, and `detective` / `corporate` outfits.
- `components/mascot/MrClawAvatar.js` — Reusable **Mr. Claw — The Corporate Fox** SVG component with 5 dynamic patience-based expressions.
- `components/mascot/MascotRewardBadge.js` — Employee of the Month badge and outfit switcher UI.
- `features/interview/interviewStorage.js` — Safe `localStorage` persistence (`nammafix.interview.v1`).
- `features/interview/interviewController.js` — State machine (`MENU`, `QUESTION_TYPING`, `ANSWERING`, `REACTING`, `WON`, `LOST`), deadline countdown timer, typewriter, combo/super-move, and clean timer teardown.
- `features/interview/interview.css` — Isolated split-color CivicCorp vs. NammaFix arena styling, keyframe animations, reduced-motion rules, and mobile layout.

## Drop 6 & Drop 7 Modules (`public/`)
- `config/challengeConfig.js` — Feature flags (`hostileTakeoverEnabled`, `securityGateEnabled`), timing constants, and storage keys.
- `context/ChallengeController.js` — Single-source-of-truth state machine coordinating Security Gate, automatic/queued Hostile Takeover, mood priority overrides, and Challenge Showcase demo bar.
- `components/mascot/MascotCage.js` — Metal-bar cage with accessible keyhole button and unlock animation.
- `features/security/securityQuestions.js`, `SecurityGate.js`, `security.css` — Drop 7 Bouncer gate, normalization, 3-strike 15s lockout timer, and Officer Spotty guard state.
- `features/takeover/TakeoverController.js`, `takeoverAnimations.css` — Drop 6 destruction/reverse keyframes, CivicCorp propaganda overlay, `FIX` key buffer + keyhole rescue, and `Civic Defender` achievement.

## Drop 8 Modules (`public/features/roast/`)
- `roastForm.js` — Custom validation engine (`validateRoastFormValues`), roast message variations, accessible error banners, and form lifecycle callbacks.
- `roast.css` — Responsive form grid, invalid-field shake keyframes, and celebration styles.
