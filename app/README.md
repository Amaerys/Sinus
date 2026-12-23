# Sinus source
- `sinus.html`: the whole app (one file, one main function). `parts/*.js|*.css`: newer modules, spliced in name order.
- `python3 build.py` makes `dist/` (index.html, sw.js, icons, `real/` linked to `real-src`).
  `real-src` must point at the real-ECG library: `ln -s ../site/real real-src`.
- `bash tests/gate.sh` builds and runs every check (needs Playwright with Chromium). Suites written before 25 December 2026 still expect
  the old mastery (15 answers), review and navigation rules in places; update those expectations before trusting a red result.
- `python3 release.py` builds and copies the result into `../site/`. The ECG library in `../site/real` is left alone.
- Learning rules (scoring, review dates, lesson order, mastery): `parts/86-engine.js`, `parts/80-learn-a-core.js`, and `srsUpdate`,
  `d3_safety`, `d3_plan` in `sinus.html`. Clinical pages: `parts/85-gaps.js`.
- Someone else on one phone (a colleague, no sync): `parts/99-solo.js`. Anything that names the owner's other apps, Claude or Drive goes behind `!solo()`;
  every file leaves through `soloFile` (an iPhone gets the share sheet). Test: `tests/solo.mjs`.
