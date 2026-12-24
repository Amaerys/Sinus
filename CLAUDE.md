# Sinus: repair guide

For a helper who has never seen this app. It teaches a doctor to read ECGs, so a wrong sentence can do harm.

## 1. What it is
Sinus is the owner's ECG trainer: lessons, quizzes, ER cases, a reading room with thousands of real ECGs from open databases, review dates, and measuring tools. It is one large page with no server, works offline, and lives at https://sinus.citrusgrove.dev/ (Cloudflare Worker `sinus`, repo Amaerys/sinus). The id is `sinus` everywhere; it never had another.

## 2. Map of the code
**`site/` is what Cloudflare serves and it is BUILT. Edit `app/`, then run `app/release.py`.** The one exception is `site/real/`, the real-ECG library: it lives only there and no script changes it.
- `app/sinus.html`: the whole app in one file, one main function. Sections are marked `/* ===== name ===== */`. Patterns, lessons, concept pages, quiz, state, `migrate()`, sync, the Citrus hub, boot.
- `app/parts/*.css`, `*.js`: newer modules. `build.py` puts them into the page in name order, so the number at the front decides who comes later and wins. Each file starts by saying what it does.
  - `50-devstore.js` second copy of the progress. `60-cloud.js` Drive sync. `70-links.js` Citrus, Yuzu, hand-off, deep links.
  - `80-learn-*.js`, `86-engine.js` learning rules. `85-gaps.js` clinical pages. `99-cases.js`, `99-lesson.js` cases and lessons.
  - `99-gym-*.js` the training pages (rapid fire, look-alikes, mark it, shift, then and now) and their numbers; read `app/docs/training.md` before you touch them or the library. `05-signs.js` the drawn signs that stand where emojis were: `sgn('book')`.
  - `40-home.js`, `98-nav.js` Today and the tabs. `95-sw.js` the update banner. `97-offline.js` saving all real ECGs. `97-trace.js` a photo into a waveform.
- `app/sw.template.js`: the service worker. `app/static/`: headers, manifest, icons, 404 page.
- Scoring, review dates, lesson order, mastery: `86-engine.js`, `80-learn-a-core.js`, and `srsUpdate`, `d3_safety`, `d3_plan` in `sinus.html`.
- `app/parts/99-zfix.js` (24/12/2026, shared by all the apps, put in by a script, never edited here): "Needs a fix or an idea", the last thing in Settings and a row in the hold menus. It keeps a line (and a picture) here and sends it to the owner's own Drive, tag `citrusFeedback`; Claude reads it only when the owner asks. The apps never call Claude. Its key is `sinus.feedback`.

## 3. Run it, test it, release it
```
cd app
ln -s ../site/real real-src          # once in a fresh checkout (release.py also does it)
python3 build.py                     # writes dist/, must say "BUILD OK <hash>"; needs Python and Node
python3 -m http.server 8080 -d dist  # look at it: http://localhost:8080/
bash tests/gate.sh                   # build, every screen, every suite; needs Playwright for Python, and Node; long. QUICK=1 shortens the screen walk
python3 release.py                   # build, then copy into ../site
```
Some older suites still expect the learning and navigation rules from before the 12/2026 rebuild (15 answers for mastery, for example). Update that expectation before you trust a red result; never loosen a check about data.
Release: raise `APPVER` in `sinus.html` (a date, shown in Settings > Diagnostics), run the gate, run `release.py`, commit `app/` and `site/` together, push `main`. Cloudflare Workers Builds deploys every push (settings in `wrangler.jsonc`; it serves `site/` as it is). Check: a green "Workers Builds" check on the commit, and https://sinus.citrusgrove.dev/sw.js shows the `VER` that build.py printed. Changes are listed in the commit messages.
Go back: Cloudflare > Worker `sinus` > Deployments > Rollback, or `git revert` and push.

## 4. Data
- localStorage `sinus-ecg-v1`: all progress, the object `S`. `stats` and `srs` per pattern, `studied`, `mx.log` (every answer), `mast` (mastery), `rm` (reading room), `cases`, `mb` (mistakes), `links`, `cloop`, `gym` (training counters), `ui`. `migrate()` and `stFix()` repair it at each start. A colleague's profile is the same key with `:<name>` added.
- IndexedDB `sinus-devstore`: a mirror of that state in two slots, used by itself when localStorage is lost or damaged. `sinus-photos`: the owner's ECG photos, only on the device, never synced. `sinus-casebook`: the owner's PDF.
- Device keys: `sinus_dev`, `sinus_sync` (sign-in), `sinus_sync_base` (last agreed state, for merging), `sinus_presync` (Undo of a sync), `sinus_hub`, `sinus_bk`, `sinus_errlog`, `sinus_libdl`. Damaged text is kept under `sinus-ecg-v1.corrupt`.
- Drive files carry `.rev` (this write), `.pv` (the one it replaced) and `.vv` (the last write of every device it holds). A part counts as overwritten only when `.vv` lacks our own last write; `sinus_sync_base.tried` holds the writes about to go out, so a lost answer or a broken upload is never counted twice (24/12/2026).
- Caches: `sinus-shell-<VER>` (the app), `sinus-real-v1` (ECGs, kept from version to version).
- Drive, hidden app folder: `sinus-core.json` and `sinus-part-00..15.json` (the synced state). Drive, the folder tagged `citrusApp=sinus`: `status.json`, monthly answers CSV, recap image, casebook PDF, `backups/`, `claude/`.
- Citrus reads `status.json` (`hubStatus()` in `sinus.html`, `lkStatusV2` in `70-links.js`). Links: `?from=citrus&do=quiz|round|mistakes|yuzu|mix|room|cases|mock`.
- Sinus reads Citrus's `plan.json` for shifts (light days). It sends missed patterns to Yuzu's inbox and cases to the `handoff` folder.

## 5. What must never change
- The keys, database and file names above, the Drive tags, the pattern ids and the fields of `status.json`.
- Every top-level key in `S` needs a line in `MERGE_RULES` (`60-cloud.js`); `suite-cloud-merge.mjs` fails without it.
- The Google client id (`SY_GCLIENT`, shared by the family). The page goes to Google and comes back, so the client needs `https://sinus.citrusgrove.dev/` as a redirect address (`parts/99-quiet.js`).
- Clinical statements, doses, scoring, review dates and merge rules: only with the owner's word, and clinical ones with a source.
- Every real ECG keeps its source and licence. Only a record with `mn` is ever scored.
- No emoji on any screen: words or a drawing from `05-signs.js`. (`status.json` keeps its emoji icons: Citrus reads them.)
- No points, levels or streaks (the owner's decision). `streak` stays in the hub file as null.
- ECG photos never leave the device. This repo is public: no personal data, no patient data.

## 6. Known traps
- **One shared scope.** A second function with the same name silently wins; `build.py` stops on it. Many parts wrap an older function (`const _x=fn; fn=function(){..._x...}`). `tests/wrappers.txt`, written by each build, lists where one is replaced without calling the old one.
- **`build.py` needs the markers** `/* APP-CSS-END */` and `/* KIT-END */` in `sinus.html`, once each. Code after `KIT-END` is the boot.
- **The service worker checks every file's fingerprint.** A file in `site/` edited by hand makes the update fail on every device, silently: they stay on the old version. Always go through `release.py`.
- **Cloudflare answers `/index.html` with a redirect**, so the page is cached as `./` only.
- **ECG chunk files are cached for a year.** A changed chunk needs a new name (the hash in it) and a new `real/index.json`.
- **Erase leaves a mark** in localStorage `ds-erase:sinus`, so the mirror does not bring erased progress back. Do not remove it.
- **`sinus_sync_base` decides what counts as removed.** Do not clear or edit it by hand: without it a merge keeps everything from both sides, removed things too.

## 7. If X breaks, look at Y
- **Will not sync:** the "Your data" card at the top of Settings, then `60-cloud.js`. A pull that would remove much asks first and saves a copy in Drive `backups/`.
- **Asks for Google again:** `parts/99-quiet.js`. Part one is the sign-in module shared by the whole app family (change it everywhere or nowhere); it gets each new hourly key from a small service in the Yuzu repo (`worker/suite.ts`), and works for an hour at a time without it. The button at the top (`#gTop`) signs in or syncs; someone using Sinus alone does not see it.
- **Old version showing:** the update banner waits, also while a quiz or timed run is on (`95-sw.js`). If it never comes, compare `site/sw.js` with the files (trap above).
- **White screen or "That screen hit a problem":** `sinus_errlog` and Settings > Diagnostics, then `go()` in `sinus.html`.
- **Lost progress:** `50-devstore.js` restores by itself at start. Else `sinus-ecg-v1.corrupt`, Settings > Undo of the last sync (ten minutes), Drive `backups/` (daily per device).
- **ECGs missing offline:** Settings > "Save all real ECGs for offline" (`97-offline.js`).
- **Citrus shows nothing:** `hubWrite` in `sinus.html`; it writes after practice, at most every five minutes, and only when signed in.

2026.12.35: the weekly Claude review is gone (the user, 24/12/2026). `S.cloop` with its saved reviews stays in the data and in the merge (60-cloud.js); nothing shows it.
