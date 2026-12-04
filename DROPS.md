# NammaFix Hackathon Drops

## Core Platform
- **NammaFix** — Bengaluru-focused Civic Issue Reporter (potholes, broken streetlights, overflowing bins, water leaks, damaged sidewalks).
- Interactive Bengaluru street map with city boundary highlight, click-to-pin GPS, camera/photo upload, community upvoting, interactive stat summary drawer, and Staff Portal login with photo-verified `Fixed` resolution.

## Drop 1 — The Commentator (Spotty)
- **Mascot**: **Spotty — Civic Detective** (green owl with deerstalker hat & magnifying glass).
- **Speech Bubble**: Reacts to clicks, scrolling to bottom, typing in inputs, hovering photos/map, and copying text (2+ lines per action, non-repeating, 2s cooldown, 3s auto-fade).
- **Runaway Button**: `+ Report Issue` jumps 3 times on `mouseenter` and settles on the 4th try; keyboard (`Tab + Enter`) always works.

## Drop 2 — Mood Swings (3D Edition)
- CSS 3D `perspective` + `rotateY` mood animations (`HAPPY`, `BORED` after 15s idle, `MISSED YOU` on tab return via `visibilitychange`, `ANNOYED` on runaway button chase).

## Drop 3 — Hire or Fire: Interview Showdown
- **Rival Platform**: **CivicCorp** (`#A64B28` burnt orange, `#262626` charcoal, `#E7C5A5` warm beige) & **Mr. Claw — The Corporate Fox**.
- **Route & Entry**: Dedicated `/interview` route, header `"Interview Showdown"` button, main-page invitation card (`"CivicCorp is hiring. Can Spotty survive the interview?"`), and occasional Spotty speech-bubble invitations.
- **Gameplay**:
  - 12 NammaFix-specific questions (`public/config/interviewQuestions.js`), shuffled questions and independently shuffled options, reshuffled only after exhaustion.
  - Typewriter question effect + deadline-based countdown (`15s` Easy, `10s` Normal, `7s` Hard) with 3-second warning animation and keyboard `1`, `2`, `3` selection.
  - Damage rules: `WITTY` (`-25` Patience), `SAFE` (`-10` Patience), `CRINGE` (`-20` Confidence), `TIMEOUT` (`-15` Confidence).
  - **Witty Combo**: 3 consecutive witty answers trigger `TRIPLE COMEBACK!` (`-50` Patience).
  - **Super Move (`Counter-Question`)**: Unlocks after 2 total witty answers (`0/2` -> `1/2` -> `READY`), usable once per match for `-35` Patience.
  - **Dynamic Expressions**: Spotty (`CONFIDENT`, `NERVOUS`, `PANICKING`, `VICTORIOUS`, `DEFEATED`) and Mr. Claw (`COMPOSED`, `IRRITATED`, `FRUSTRATED`, `FURIOUS`, `IMPRESSED`).
  - **Persistence & Reward**: Saved under `nammafix.interview.v1` in `localStorage`. First win unlocks **Employee of the Month** (golden badge, CEO suit outfit toggle, and `Senior Civic Detective` title on the main site).

## The Time Machine
- Header era switcher (`1999`, `2010`, `2077`, `Now`) applying `era-1999`, `era-2010`, `era-2077` classes across the entire app, Spotty, and the Interview Arena.

## The Feedback Ledger
- Decodes Roman numeral ratings, Unix timestamps (IST), Base64 avatars, and reversed review text, sorted newest first with a custom CSS average rating bar and Spotty mood sync.

## Drop 6 — Hostile Takeover (30 pts)
- **Global Storyline Controller** (`public/context/ChallengeController.js`) with explicit states (`SECURITY_GATE`, `NORMAL`, `DESTRUCTION`, `TAKEN_OVER`, `RESCUING`, `RESTORED`).
- **Automatic Session Trigger**: Random 30–60s delay on initial load (`sessionStorage`-tracked once per session); queues behind the Security Gate or defers during an active Interview Showdown.
- **5-Second Destruction Sequence**: Animates 6 elements (`.topbar`, `.brand h1`/`#spottyMascotSlot`, `.map-panel`, `.feed-panel`, `#openReportBtn`, `#spottyWidget`) without deleting DOM or database records.
- **CivicCorp Takeover Overlay & Kidnapped Spotty**: Reuses **CivicCorp** (`#A64B28`, `#262626`, `#E7C5A5`) and **Mr. Claw**, traps Spotty (`SCARED` 3D mood) inside an SVG/CSS cage (`MascotCage.js`) with pleading speech bubbles and subtle hints.
- **Dual Rescue Mechanism**: Type `FIX` anywhere (case-insensitive rolling buffer) OR click/tap the accessible cage keyhole (`#cageKeyholeBtn`).
- **Reverse Restoration**: Unlocks cage, shows Mr. Claw retreat dialogue, reverses destruction animations without page reload or data loss, celebrates with `"NAMMAFIX RESTORED"`, and unlocks the `"Civic Defender"` achievement.

## Drop 7 — The Bouncer (10 pts)
- **Full-Screen Security Gate** (`public/features/security/SecurityGate.js`): Appears before initial access (`sessionStorage`-persisted for the browsing session) featuring **Officer Spotty — Head of Civic Security** (`security` outfit with cap, sunglasses, badge, crossed wings).
- **6 NammaFix Riddles** (`public/features/security/securityQuestions.js`): Normalized matching with accepted aliases, Enter key support, no runaway behavior.
- **Wrong Attempts & 15s Lockout**: Tracks up to 3 wrong attempts with non-repeating rejection lines, head-shake animation, and input flash; 3 strikes trigger a 15-second `SECURITY LOCKDOWN` countdown (`sessionStorage`-persisted lockout expiry).
- **Challenge Showcase Bar**: Includes `Replay Hostile Takeover`, `Replay Security Gate`, and `Interview Showdown` demo controls.

## Drop 8 — Roast My Form (10 pts)
- **Citizen Contact & Feedback Form** (`public/features/roast/roastForm.js`, `roast.css`):
  - Custom JavaScript validation (`novalidate`) across `name` (3–60 chars), `email` (format), `phone` (10 digits), `age` (18–100), and `message` (10–500 chars).
  - Displays the first failed validation rule with an accessible `role="alert"` inline banner, `aria-invalid` / `aria-describedby`, red border, and shake animation.
  - Multiple non-repeating humorous roast variations per rule.
- **SMUG Mood & Typewriter Speech Bubble**:
  - Added `SMUG` 3D mood (raised/lowered brow, smirk, head tilt) in `SpottyAvatar.js` and `styles.css`.
  - Locks `SMUG` while validation errors remain (preventing idle/tab-switch/commentator overrides) and typewrites the roast in Spotty's speech bubble.
  - Valid submission switches Spotty to `HAPPY`, triggers a celebratory bounce + success banner, and restores normal Drop 2 mood tracking.
