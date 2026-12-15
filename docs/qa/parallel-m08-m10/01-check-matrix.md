# Check matrix M08–M10 — AGENT Q Phase 1

Дата: 2026-12-15  
Base: `13c932f` · Branch: `qa-m08-m10`  
Статуси: **PASS** | **FAIL** | **NOT RUN**  
Контекст FAIL у Phase 1 = **baseline gap** на `13c932f` (scaffold / runtime), не вердикт авторського результату після merge.

> **Phase 2/3:** усі пункти з позначкою «потрібен unified commit» лишаються **NOT RUN** до merge A/B/C координатором. Integrated QA **не** заявлено.

Легенда джерел: `01`=M08 · `02`=M09 · `03`=M10 · `05`=COMMON · `STD`=project-standards · `Q`=04_QA

---

## Summary (authoritative)

| Scope | Total | PASS | FAIL | NOT RUN |
|---|---:|---:|---:|---:|
| C · 05_COMMON + standards | 42 | 3 | 1 | 38 |
| M08 · 01_M08 | 38 | 2 | 12 | 24 |
| M09 · 02_M09 | 36 | 0 | 10 | 26 |
| M10 · 03_M10 | 40 | 1 | 11 | 28 |
| R · Regression M01–M07 | 18 | 0 | 0 | 18 |
| I · Integration / shared collision | 12 | 1 | 4 | 7 |
| **TOTAL** | **186** | **7** | **38** | **141** |

PASS у Phase 1 лише за **статичною** інспекцією base (registry/course/існування файлів/контракт).  
Browser / e2e / visual open-of-screenshots для M08–M10 на unified build — **NOT RUN**.

---

## C — 05_COMMON + project-standards (shared)

| ID | Вимога | Src | Evidence Phase 1 | Status |
|---|---|---|---|---|
| C-01 | Лише Trainings; без ESOSH site / DB / payments / real certs | 05 | Межі проєкту в правилах; demoshell | PASS |
| C-02 | Не змінювати прийняті M01–M07 у роботі A/B/C | 05 | Ownership у coordinator; Phase 2 diff | NOT RUN |
| C-03 | Не починати M11–M16 | 05 | Base: M11–16 planned scaffolds | PASS |
| C-04 | Shared changes лише через координатора | 05 / 00 | Документовано; Phase 2 audit | NOT RUN |
| C-05 | UI українською | 05 | i18n keys існують; runtime UA check | NOT RUN |
| C-06 | Результати сумісні з існуючим runtime | 05 | Unified build after merge | NOT RUN |
| C-07 | Medical status **draft**; не READY | 05 / Q | Каталог/сценарії draft або demo-accept | PASS |
| C-08 | Нагорода лише за успішний контроль | 05 | Award path у runner; exam fail path | NOT RUN |
| C-09 | Навчання ≠ контроль (окремий результат) | 05 | train/exam modes у сценаріях | NOT RUN |
| C-10 | Не імітувати фізичні виміри (глибина, об’єм, герметичність) | 05 | Текст UI + відсутність fake «см» | NOT RUN |
| C-11 | Умовні анімації/тривалість явно відрізняти від мед. норм | 05 | Copy + result metrics | NOT RUN |
| C-12 | Мед. джерела: МОЗ №441, ERC 2025 BLS; фіксувати розбіжності | 05 | Module medical docs after authors | NOT RUN |
| C-13 | Не змішувати джерела в новий алгоритм | 05 | Medical docs review | NOT RUN |
| C-14 | M02-MED-001 не розширювати спірним оцінюванням | 05 | Diff M02 after integration | NOT RUN |
| C-15 | Сценарій: дорослий, без реакції, без норм. дихання; безпека; допомога | 05 | Scenario framing / intro | NOT RUN |
| C-16 | Не поширювати на дітей / утоплення / special | 05 | Content audit | NOT RUN |
| C-17 | Не пропонувати практику на здоровому | 05 | Disclaimer UI | NOT RUN |
| C-18 | Відкрити кожен ассет; не судити по імені | 05 / STD | Phase 1: частково (hands/AED); повний suite — Phase 2 | NOT RUN |
| C-19 | Один персонаж / узгоджені ракурси / Character Kit | 05 / STD | Asset visual audit unified | NOT RUN |
| C-20 | Невірне фото ≠ успішний результат | 05 | Exam/result scenes | NOT RUN |
| C-21 | Немає ассета → схема + backlog; без ассета оцінка не ready | 05 | asset-backlog + module readiness | NOT RUN |
| C-22 | Без шахматки / пікселізації / tech jargon / чорних заглушок | 05 / STD | Visual Phase 2 | NOT RUN |
| C-23 | Світлі картки обладнання + UA підписи | 05 | Visual | NOT RUN |
| C-24 | Info illustration height limits (320–400 / 240–320) | 05 / STD | Layout measure | NOT RUN |
| C-25 | Сцена + інструкція без постійного scroll | 05 / STD | Viewport matrix | NOT RUN |
| C-26 | Font ~16 / ~14; не стискати | 05 | Computed styles | NOT RUN |
| C-27 | WCAG AA contrast 4.5:1 / 3:1 | 05 | Contrast measure | NOT RUN |
| C-28 | Колір не єдиний сигнал результату | 05 | UI audit | NOT RUN |
| C-29 | Exam не розкриває зону/варіант/стан | 05 / STD | Exam spoilers | NOT RUN |
| C-30 | Інструкція керування лишається в exam | 05 | Copy exam | NOT RUN |
| C-31 | Після операції стан видимий до «Далі» (де застосовно) | 05 | Continuity | NOT RUN |
| C-32 | Немає штучного «Далі» між компресіями / перед resume CPR | 05 | M09/M10 flow | NOT RUN |
| C-33 | Author self-QA: build + train + exam pass/fail + branches | 05 | Author reports ≠ proof; Q retest | NOT RUN |
| C-34 | Viewports 1920 / 1366 / 768 / 390 | 05 / Q | Screenshots + open | NOT RUN |
| C-35 | Real pointer events; touch emulation ≠ physical device claim | 05 | Browser | NOT RUN |
| C-36 | Console / asset 404 / timers / leave-page / restart | 05 | Browser | NOT RUN |
| C-37 | Coordinate transform correctness (object-fit etc.) | 05 / STD | Hotspot geometry | NOT RUN |
| C-38 | No horizontal overflow | 05 | Layout | NOT RUN |
| C-39 | Visual: open every key frame (not only save) | 05 / Q | Phase 2 | NOT RUN |
| C-40 | DOM boxes / overflow / contrast / zones on resize | 05 | Phase 2 | NOT RUN |
| C-41 | Fix found visual defects; retest (authors); Q verify | 05 | Phase 3 | NOT RUN |
| C-42 | hands-a/b/c visually distinct for teaching | 05 / 01 / STD | Opened PNG: майже ідентичні; scenario comment confirms | FAIL |

C totals: **42** · PASS **3** · FAIL **1** · NOT RUN **38**

---

## M08 — 01_M08 «Компресії грудної клітки»

Scenario id: `cpr-compressions` · version `0.1.0` · catalog **in-progress** · reviewStatus **draft**

| ID | Вимога | Src | Baseline note | Status |
|---|---|---|---|---|
| M08-01 | Revision existing trainer; not blind rewrite | 01 | Interactive scaffold exists | PASS |
| M08-02 | Report Rhythm/CPR contract to coordinator | 01 | Documented in 00-coordinator | PASS |
| M08-03 | No uncoordinated shared runtime edits | 01 | Phase 2 diff | NOT RUN |
| M08-04 | Compact intro: sternum lower half, hands, 100–120, 5–6 cm explain, full recoil, minimize pauses | 01 | No dedicated info step in scenario (starts image-select) | FAIL |
| M08-05 | Disclaimer: not a manikin substitute | 01 | `disclaimerKey` present; UI copy check | NOT RUN |
| M08-06 | Depth/force not scored as fake numbers | 01 | Metrics: place/count/rhythm only in engine | NOT RUN |
| M08-07 | Three visually distinct hand cards; no embedded checkmarks | 01 | hands-a/b/c nearly identical; correct=`b` provisional | FAIL |
| M08-08 | Train explains; exam no spoilers | 01 | Mode paths | NOT RUN |
| M08-09 | Compression zone = lower sternum; not nipples/ribs/abdomen/xiphoid | 01 | Single ellipse draft coords; no negative regions | FAIL |
| M08-10 | Hotspot calibrated to displayed image all viewports | 01 | Browser + geometry | NOT RUN |
| M08-11 | Boundary + negative area clicks | 01 | Browser | NOT RUN |
| M08-12 | Rhythm via mouse/finger presses | 01 | HotspotScene pointer → rhythm | NOT RUN |
| M08-13 | Train: slow/ok/fast indicator + count; metronome optional | 01 | Tone + count exist; metronome? | NOT RUN |
| M08-14 | Exam: no rate-judgement spoiler tip | 01 | `showRhythmMetrics` true globally — risk exam leak | FAIL |
| M08-15 | Monotonic timestamps; intervals between valid presses | 01 | scoring uses intervals | NOT RUN |
| M08-16 | No hold / key-repeat as series | 01 | pointerdown only; keyboard? | NOT RUN |
| M08-17 | Single click ≠ enough for rate | 01 | avgBpm fallback `presses*4` if 1 press — edge risk | FAIL |
| M08-18 | Deduplicate touch+click | 01 | `isPrimary` only; no explicit touch/click dedupe window | FAIL |
| M08-19 | Handle pause / blur / reset | 01 | No pauseCount; blur not handled in rhythm | FAIL |
| M08-20 | Duration = ~30 compressions or agreed short demo; not medical norm | 01 | `durationMs: 15000` timed — not count-30 | FAIL |
| M08-21 | Sustained rhythm ≠ avg only; keep interval share; draft thresholds | 01 | rhythmRatio exists; thresholds draft | NOT RUN |
| M08-22 | Test slow / fast / correct / chaotic | 01 | Browser | NOT RUN |
| M08-23 | Conditional chest/hand motion; no claim of measured depth | 01 | Visual | NOT RUN |
| M08-24 | Result shows what was measured (place, count, rhythm, pauses) | 01 | Result UI; pauses missing | FAIL |
| M08-25 | No fake cm / force / medical qualification | 01 | Copy | NOT RUN |
| M08-26 | Hints don’t obscure chest | 01 | Layout | NOT RUN |
| M08-27 | No extra timer on selection screens | 01 | UI | NOT RUN |
| M08-28 | Train/exam results separated; progress not reset to 0 | 01 | Progress store | NOT RUN |
| M08-29 | Next → M09; retry; catalog | 01 | Nav | NOT RUN |
| M08-30 | Award only on successful exam criteria | 01 | Award path | NOT RUN |
| M08-31 | Publish reusable compression events API for M09/M10 | 01 | Proposal in 00; extract **not** applied | FAIL |
| M08-32 | Assets: CPR kit / chest / hands / supine quality+anatomy | 01 | hands FAIL; chest open deferred full QA | FAIL |
| M08-33 | Local M08 assets unique names if added | 01 | After author | NOT RUN |
| M08-34 | Tests: zones/hands/bpm bounds/pause/retry/blur/double/exam | 01 | No product test suite; Q skeletons only | NOT RUN |
| M08-35 | Mobile zone accuracy | 01 | 390 viewport | NOT RUN |
| M08-36 | All 05_COMMON for M08 | 01 | Rollup | NOT RUN |
| M08-37 | Critical fail on wrong zone (configured) | 01 | `criticalOnFail: true` on zone | NOT RUN |
| M08-38 | Reusable extract does not break M04/M05 hotspot/drag | 01 | Integration regression | NOT RUN |

M08 totals: **38** · PASS **2** · FAIL **12** · NOT RUN **24**

---

## M09 — 02_M09 «Штучні вдихи та цикл СЛР»

Scenario id: `rescue-breaths-cpr-cycle` · `0.1.0-draft` · catalog **planned**

| ID | Вимога | Src | Baseline note | Status |
|---|---|---|---|---|
| M09-01 | Inspect scaffold; don’t rewrite M08 | 02 | Scaffold = image/choice only (expected start) | NOT RUN |
| M09-02 | Use M08 compression interface or coordinated adapter | 02 | No rhythm/cycle mechanic; no adapter | FAIL |
| M09-03 | Local reusable ventilation component | 02 | Missing | FAIL |
| M09-04 | No parallel rhythm engine | 02 | Phase 2 code audit | NOT RUN |
| M09-05 | Intro: adult unresponsive; help called; mask/barrier per MOZ #441 | 02 | No info step; only interactive choices | FAIL |
| M09-06 | Breath ~1 s to chest rise; not excessive; 2 breaths; pause ≤10 s (verify edition) | 02 | Not implemented | FAIL |
| M09-07 | Compact 30:2 shown | 02 | Only multiple-choice «30-2» | FAIL |
| M09-08 | Don’t claim browser measures volume/seal/physical breath | 02 | Copy after impl | NOT RUN |
| M09-09 | Prep: head-tilt/chin-lift + mask placement; anatomic options | 02 | image-select only; `standing` misuse | FAIL |
| M09-10 | Prep not long mandatory stop each cycle | 02 | Cycle UX | NOT RUN |
| M09-11 | Breath practice: hold ~1 s; conditional chest rise | 02 | Missing mechanic | FAIL |
| M09-12 | Train: short/long signal explain; exam no spoil | 02 | Missing | NOT RUN |
| M09-13 | Distinct rise vs no-rise without diagnostic headline | 02 | Missing | NOT RUN |
| M09-14 | Failed rise → correct head/mask + 2nd try within pause | 02 | Missing | FAIL |
| M09-15 | After 2 ineffective → resume compressions; obstruction consider; no endless breaths; no blind finger sweep | 02 | Missing | FAIL |
| M09-16 | Cycle: 30 compressions (M08) → 2 breaths → immediate return; ≥2 cycles | 02 | Only choice-select 30-2 | FAIL |
| M09-17 | Neutral 30/2 counter + phase; no «Далі» between immediate phases | 02 | Missing | FAIL |
| M09-18 | Don’t count extra breaths / wrong transition as valid cycle | 02 | Missing | NOT RUN |
| M09-19 | Measure virtual pause; no score for physical volume | 02 | Missing | NOT RUN |
| M09-20 | Alt branch: continuous compressions if can’t ventilate; not auto-error | 02 | Missing | FAIL |
| M09-21 | Final report: order, rhythm, pauses, cycles; conditionality | 02 | Missing | NOT RUN |
| M09-22 | Nav: M10 / retry / catalog; award on exam success only | 02 | Nav after ready | NOT RUN |
| M09-23 | Assets: head-profile, mask, upper torso, rescuer hands; mask not floating | 02 | Pack exists; quality TBD | NOT RUN |
| M09-24 | Chest-rise anim on same model; no character swap | 02 | Missing | NOT RUN |
| M09-25 | QA: two full cycles | 02 | Phase 2 | NOT RUN |
| M09-26 | Wrong compression/breath counts | 02 | Phase 2 | NOT RUN |
| M09-27 | Too-long pause | 02 | Phase 2 | NOT RUN |
| M09-28 | Two ineffective breaths → resume | 02 | Phase 2 | NOT RUN |
| M09-29 | Alt continuous-compressions branch | 02 | Phase 2 | NOT RUN |
| M09-30 | Reset each phase | 02 | Phase 2 | NOT RUN |
| M09-31 | Exam pass/fail | 02 | Phase 2 | NOT RUN |
| M09-32 | Re-integration check with M08 | 02 | After merge order M08→M09 | NOT RUN |
| M09-33 | All 05_COMMON | 02 | Phase 2 | NOT RUN |
| M09-34 | Don’t edit M08/M10 product files | 02 | Ownership | NOT RUN |
| M09-35 | Medical draft + source citations in module docs | 02 / 05 | Docs after author | NOT RUN |
| M09-36 | Barrier «none» must not use unrelated standing full-body as teaching win | 02 / 05 | `standing` asset in options | FAIL |

M09 totals: **36** · PASS **0** · FAIL **10** · NOT RUN **26**  
(M09-01 counted NOT RUN — scaffold inspect done informally; formal PASS reserved for Phase 2 ownership check.)

---

## M10 — 03_M10 «АЗД / AED»

Scenario id: `aed` · `0.1.0-draft` · catalog **planned**

| ID | Вимога | Src | Baseline note | Status |
|---|---|---|---|---|
| M10-01 | Use drag-place, hotspot, M08 compression contract | 03 | Hotspot+image/choice only; **no** drag-place pads; no CPR resume | FAIL |
| M10-02 | Local reusable virtual AED device UI | 03 | Missing (image-select «power») | FAIL |
| M10-03 | No real device / calls / external API | 03 | Still true for scaffold | PASS |
| M10-04 | Intro: power, follow prompts, bare chest, pads, clear for analyze/shock, resume CPR | 03 | No intro content step | FAIL |
| M10-05 | Semi-auto with shock button; explain fully-auto difference | 03 | Missing | FAIL |
| M10-06 | Don’t delay CPR to hunt AED; don’t teach ECG interpretation | 03 | Copy | NOT RUN |
| M10-07 | Power: interactive power control; screen/indicator + UA command | 03 | image-select not device UI | FAIL |
| M10-08 | Sound optional; text duplicates; sound not sole carrier | 03 | Missing | NOT RUN |
| M10-09 | Chest prep: consistent supine/open clothing state | 03 | `aed-bare-chest-top` only; no state transition | FAIL |
| M10-10 | Don’t mix special wet/hair/etc. into base drill | 03 | Content | NOT RUN |
| M10-11 | Two independent draggable pads; persist on chest | 03 | image-select pads + multi-region hotspot — **not** dual drag | FAIL |
| M10-12 | Antero-lateral: RU chest below clavicle; LL below axilla; patient L/R | 03 | Regions draft; L/R vs viewer audit | NOT RUN |
| M10-13 | Device/pack diagram OK in exam; no patient hotspot spoilers | 03 | Exam spoilers | NOT RUN |
| M10-14 | Drag + tap-to-place | 03 | Missing for pads | FAIL |
| M10-15 | Wrong placement not credited | 03 | Hotspot logic exists generally | NOT RUN |
| M10-16 | Analyze: clear patient; contact = safety violation / block shock | 03 | Only choice-select shock-safety | FAIL |
| M10-17 | Shock not available before analyze complete | 03 | Missing device state machine | FAIL |
| M10-18 | Branch A shock advised; Branch B no shock → immediate CPR | 03 | Single safety choice; no A/B device branches | FAIL |
| M10-19 | No naturalistic electrocution visuals; no claim ROSC guaranteed | 03 | Copy/visual | NOT RUN |
| M10-20 | Resume CPR immediately after command; pads stay on | 03 | No rhythm/resume step | FAIL |
| M10-21 | Short M08 compression fragment; distinguish device 2-min vs demo | 03 | Missing | FAIL |
| M10-22 | No mandatory «Далі» before resume CPR | 03 | Flow | NOT RUN |
| M10-23 | Continue until valid stop reason; no lay pulse check required | 03 | Copy | NOT RUN |
| M10-24 | Final: device/pads state preserved; sequence+safety report; award rules | 03 | Missing richness | NOT RUN |
| M10-25 | Nav: retry / catalog / next M11 when available | 03 | Nav | NOT RUN |
| M10-26 | Assets: AED, pads, bare chest, supine; matching angles | 03 | Files exist; quality TBD | NOT RUN |
| M10-27 | Name «АЗД (AED)» OK; no English tech jargon in UI | 03 | Catalog title uses AED; copy audit | NOT RUN |
| M10-28 | QA: power on | 03 | Phase 2 | NOT RUN |
| M10-29 | Wrong order | 03 | Phase 2 | NOT RUN |
| M10-30 | Both pads + adjacent wrong zones + patient side | 03 | Phase 2 | NOT RUN |
| M10-31 | Analyze/shock with contact | 03 | Phase 2 | NOT RUN |
| M10-32 | Both device decision branches | 03 | Phase 2 | NOT RUN |
| M10-33 | Inactive button press | 03 | Phase 2 | NOT RUN |
| M10-34 | Immediate CPR resume | 03 | Phase 2 | NOT RUN |
| M10-35 | Reset during analyze; no stuck timers | 03 | Phase 2 | NOT RUN |
| M10-36 | Mobile | 03 | Phase 2 | NOT RUN |
| M10-37 | No regression M01–M09 | 03 | Phase 2 | NOT RUN |
| M10-38 | All 05_COMMON | 03 | Phase 2 | NOT RUN |
| M10-39 | Don’t edit M08/M09 product | 03 | Ownership | NOT RUN |
| M10-40 | Pad-pair reference must not be exam answer key on patient | 03 | Scenario comment warns; UI check | NOT RUN |

M10 totals: **40** · PASS **1** · FAIL **11** · NOT RUN **28**

---

## R — Regression M01–M07 (Phase 2 mandatory)

| ID | Route / mechanic | Status |
|---|---|---|
| R-01 | M01 informational acknowledge + catalog | NOT RUN |
| R-02 | M02 combined: response/airway/breathing + exam critical | NOT RUN |
| R-03 | M03 informational call | NOT RUN |
| R-04 | M04 hotspot wound + hold-pressure + drag dressing | NOT RUN |
| R-05 | M05 drag-place TQ + strap/windlass/time | NOT RUN |
| R-06 | M06 wound-pack + timers + assess no-spoil exam | NOT RUN |
| R-07 | M07 series-tap back blows + hands cards + thrust continuous pump | NOT RUN |
| R-08 | Shared HotspotScene hint only in train | NOT RUN |
| R-09 | Shared DragPlace touch + tap-to-place | NOT RUN |
| R-10 | Awards / exam fail no award | NOT RUN |
| R-11 | Catalog statuses / next-module navigation | NOT RUN |
| R-12 | Progress localStore isolation / restart | NOT RUN |
| R-13 | Viewport smoke 1366 on M04–M07 key steps | NOT RUN |
| R-14 | Console clean on smoke paths | NOT RUN |
| R-15 | M07 residual: thrust top-arc continuous pump (post-`13c932f`) | NOT RUN |
| R-16 | M07 residual: clearance at maxCount 5 (no clearAfterCount 3) | NOT RUN |
| R-17 | M07 residual: exam no zone spoiler on series-tap / thrust | NOT RUN |
| R-18 | M07 residual: large abd-hands PNG decode on mobile | NOT RUN |

R totals: **18** · PASS **0** · FAIL **0** · NOT RUN **18**

---

## I — Integration / shared-component collisions

| ID | Risk | Status |
|---|---|---|
| I-01 | Rhythm embedded in ScenarioRunner (no CompressionRhythm extract) | FAIL |
| I-02 | M09/M10 need targetPressCount / short resume — type gap | FAIL |
| I-03 | Parallel rhythm engines if B/C ignore contract | NOT RUN |
| I-04 | ScenarioRunner merge conflicts (A/B/C all touch runner?) | NOT RUN |
| I-05 | trainer.css global collisions | NOT RUN |
| I-06 | uk.ts key collisions | NOT RUN |
| I-07 | characterKit / asset path collisions | NOT RUN |
| I-08 | HotspotScene shared by M02/M04/M08/M10 — regression after shared edits | NOT RUN |
| I-09 | DragPlace shared M04/M05; M10 must reuse not fork | FAIL |
| I-10 | Registry/course status bumps only at integration | NOT RUN |
| I-11 | showRhythmMetrics exam spoiler coupling | FAIL |
| I-12 | Progress award IDs unique across M08–M10 | PASS |

I totals: **12** · PASS **1** · FAIL **4** · NOT RUN **7**

---

## Phase gate

| Gate | Status |
|---|---|
| Phase 1 docs + matrix + skeletons | DONE |
| Waiting coordinator merge A/B/C | **YES** |
| Phase 2 independent browser QA | **NOT STARTED** |
| Phase 3 defect table | **NOT STARTED** |
| Module verdicts «Готовий до приймання» | **NOT APPLICABLE YET** |
| READY | **NEVER by Q** |
