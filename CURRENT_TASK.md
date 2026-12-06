# CURRENT TASK: VOCAFLOW v1.0-4 (BUILD 363) — COMPREHENSIVE BUGFIXES, SOUNDTRACK DUCKING & REPO CLEANUP

## Status: COMPLETED & VERIFIED
- **Version**: `v1.0-4 (Build 363)`
- **Completed Tasks**:
  1. **AdBlock Warning Modal & Detection Fixes**:
     - Removed inline `display: none;` from `#modal-adblock-warning` (`modal-adblock-warning.html`) so `.modal-overlay.active { display: flex; }` renders properly.
     - Blocked `Escape` key from closing `#modal-adblock-warning` (`app.js`).
     - Added `navigator.onLine` guard and `AbortController` timeout in `checkAndTriggerAdBlockDetection()` (`02-state-core.js`).
  2. **VocaSoundtrack BGM Default ON, Gesture Fix, Ducking & Text Fixes**:
     - Changed `soundtrackEnabledSetting` default to ON (`!== 'false'`) at 25% volume with `Number.isFinite(...)` validation.
     - Fixed `tryAutoStartSoundtrackOnUserGesture` listener registration/removal in `app.js` and `02-state-core.js`.
     - Added auto-ducking during TTS / Dictation / Speaking playback and auto-pause during Speaking / AI Voice recording with automatic restoration.
     - Fixed settings comment (`modal-settings.html`) and mojibake `showToast` in `setAdminVipStatus` (`02-state-core.js`).
  3. **Quizlet-Style Autocomplete Race Condition & Feedback (`04-decks-manager.js`)**:
     - Verified `#modal-word.active` and input focus state after async Datamuse/Google Translate fetches complete.
     - Added clear offline / empty-result `showToast` feedback on manual `💡 Gợi ý nghĩa` (`forceShow = true`).
  4. **Admin Portal Account Deletion & Duplicate Cleanup (`03-auth.js`)**:
     - Updated `deleteStudentAccountOnCloud` to delete `/vip_users_index/${uid}.json`, purge merged duplicate email nodes (`mergedDuplicateUids`), and refresh live stats/pills via `updateAdminStudentsStatsUI()`.
  5. **Script Portability, `.gitignore`, Pre-Flight Tests & 7-Point Version Sync (`v1.0-4 Build 363`)**:
     - Replaced old hardcoded repo and `git.exe` paths in `build_vocaflow.ps1`, `test_suite_v1.ps1`, and `GITHUB_RELEASE/push_github.ps1` using `$PSScriptRoot` and `Get-Command git`.
     - Added `*_err.txt` / `edge_eval_err.txt` / `*.log` to `.gitignore`, untracked temp logs, expanded `test_suite_v1.ps1` assertions, and synchronized `v1.0-4 (Build 363)` across all 7 version points.
  6. **GitHub Pages Scope Isolation & Cleanup Service Worker (Option A)**:
     - Isolated `iamjulies/iamjulies.github.io` deploy in `GITHUB_RELEASE/push_github.ps1` to push only `.nojekyll`, lightweight query/hash-preserving `index.html` redirect to `https://iamjulies.github.io/VocaFlow/`, and self-destructing cleanup `sw.js` (unregisters legacy root SW & clears old root caches so sibling project routes like `/hnue-quiz/` are unaffected).
     - Added `*.github.io` + `/VocaFlow` subpath guard before `navigator.serviceWorker.register(...)` in `02-state-core.js`, and `self.registration.scope` enforcement in `sw.js` / `Release_App/sw.js`.
