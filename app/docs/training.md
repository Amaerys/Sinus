# Training pages and the ECG library (23/12/2026)

## The pages (Practise tab)
`99-gym-a-core.js` is the engine (choose an ECG, build the choices, log, highlight leads, why and where). The pages: `b` Rapid fire, `c` Look-alikes and Then and now, `d` Mark it, `e` Shift, `f` the numbers page (Me > Am I getting better?), the tabs and the Home row. `99-gym-data.js` holds the reviewed teaching data: look-alike families (`GY_FAM`), pairs (`GY_PAIR`), one-line tells (`GY_TELL`), shift patients (`GY_CASE`, each with its sources in `src`).
- No limit, no points, no streak, on purpose.
- State: `S.gym` (counters only). Settings of the pages: `S.ui.gy`.
- Answers go through `record()`, so review dates follow the same rules as everywhere. Letters in `mx.log`: `j` rapid fire and `y` shift (both a first read without help, so they count for the can't-miss score), `u` look-alikes and `v` then and now (with help, so they don't).

## The library (`site/real/`)
`index.json` lists the ECGs, the `*.json` chunks hold them. Fields of a record added on 23/12/2026:
- `mn`: the one pattern this ECG safely shows. **Only these are scored.** Set after an audit and a second independent read; anything doubtful has no `mn`.
- `al`: patterns that are also true or arguable here. They are never offered as a wrong choice.
- `hr pr qrs qtc ax`: measured from the signal. `st`: ST level in mm, 60 ms after the J point. `lo`: leads to look at. `say`: one line for the learner.
- `sh`: show only. `sm`: same patient group. `dp`: duplicate of another record.
Top level: `ser` = several ECGs of one patient (then and now), `mk` = marking tasks whose true positions come from the database's own cardiologists (LUDB, QTDB).
Sources and licences are in `src` and shown under each ECG.

## Drawn ECGs
Where no safe real recording exists (for example de Winter, hyperacute T, posterior MI, Mobitz II, torsades, pulmonary embolism) the page draws one with `synth()` and says so.

## Where the corrected rules come from
AVRT, RP interval about 90 ms: ESC 2019 SVT guideline. Infarct Q waves in two neighbouring leads: Fifth Universal Definition of MI 2026, https://doi.org/10.1093/eurheartj/ehr291 . Bradycardia under 50/min: ACC/AHA/HRS 2018. Left axis from -30, anterior fascicular block from -45 degrees: AHA/ACCF/HRS 2009 part III. Bundle branch block with ongoing ischaemic pain is handled like a STEMI: ESC ACS guideline 2023. Tremor that copies VT: Martens 2015, https://doi.org/10.1503/cmaj.140768 ; which limb electrode moved: https://doi.org/10.19102/icrm.2021.120904 .
The labels were checked by software and by a second independent AI reader, not by a cardiologist.
