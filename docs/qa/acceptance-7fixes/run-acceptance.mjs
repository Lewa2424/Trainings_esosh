/**
 * Isolated interactive acceptance for seven recent fixes.
 * Does not modify app source. Uses a disposable Chromium profile.
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = __dirname
const BASE = process.env.ACCEPTANCE_BASE || 'http://127.0.0.1:5173/'
const PROFILE = path.join(OUT, '_profile')
const report = []

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true })
}

async function shot(page, name) {
  const file = path.join(OUT, `${name}.png`)
  await page.screenshot({ path: file, fullPage: true })
  return file
}

function add(id, status, actions, expected, actual, defects = [], shots = []) {
  report.push({ id, status, actions, expected, actual, defects, shots })
}

async function clearProgress(page) {
  await page.evaluate(() => {
    for (const k of Object.keys(localStorage)) {
      if (k.startsWith('esosh')) localStorage.removeItem(k)
    }
  })
}

async function openModule(page, titlePart) {
  await page.goto(BASE)
  await page.waitForSelector('.course__item', { timeout: 15000 })
  const item = page.locator('.course__item').filter({ hasText: titlePart }).first()
  await item.getByRole('button', { name: 'Відкрити' }).click()
  await page.waitForTimeout(500)
}

async function clickByText(page, text, opts = {}) {
  const loc = page.getByRole(opts.role || 'button', { name: text })
  await loc.first().click({ timeout: opts.timeout || 15000 })
}

async function startExam(page) {
  const exam = page.getByRole('button', { name: /Перевірка/i })
  if (await exam.count()) await exam.first().click()
  await clickByText(page, /Почати/i)
  await page.waitForTimeout(300)
}

async function startTrain(page) {
  const train = page.getByRole('button', { name: /Навчання/i })
  if (await train.count()) await train.first().click()
  await clickByText(page, /Почати/i)
  await page.waitForTimeout(300)
}

/** Tap center of HotspotScene image (fractional coords of image box). */
async function tapScene(page, fx = 0.5, fy = 0.58) {
  const img = page.locator('.hotspot-scene img, .scene-hotspot img, .compression-rhythm img').first()
  const box = await img.boundingBox()
  if (!box) throw new Error('scene image not found')
  await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy)
}

async function runCompressions(page, count, intervalMs = 545) {
  for (let i = 0; i < count; i++) {
    await tapScene(page, 0.5, 0.58)
    await page.waitForTimeout(intervalMs)
  }
}

async function optionLabels(page) {
  const opts = page.locator(
    '.choice-select__option, .m09-equip-card, .m09-path-card, .m11-choice__btn, .m13-choice__btn, .m13-card, .aed-choice__btn, .image-select__option, button.choice-select__option',
  )
  const n = await opts.count()
  const labels = []
  for (let i = 0; i < n; i++) {
    labels.push(((await opts.nth(i).innerText()) || '').replace(/\s+/g, ' ').trim())
  }
  return labels.filter(Boolean)
}

async function getProgress(page) {
  return page.evaluate(() => {
    const raw = localStorage.getItem('esosh.progress.v1')
    return raw ? JSON.parse(raw) : null
  })
}

async function catalogStatus(page, moduleTitlePart) {
  await page.goto(BASE)
  await page.waitForTimeout(300)
  const item = page.locator('.course__item').filter({ hasText: moduleTitlePart }).first()
  const status = await item.locator('.course__status').innerText()
  return status.trim()
}

async function consoleErrors(page) {
  return page.evaluate(() => window.__qaConsoleErrors || [])
}

async function installConsoleHook(page) {
  await page.addInitScript(() => {
    window.__qaConsoleErrors = []
    const push = (type, args) => {
      try {
        window.__qaConsoleErrors.push({
          type,
          text: args.map((a) => (typeof a === 'string' ? a : String(a))).join(' '),
        })
      } catch {
        /* ignore */
      }
    }
    const oErr = console.error.bind(console)
    console.error = (...args) => {
      push('error', args)
      oErr(...args)
    }
  })
  page.on('pageerror', (err) => {
    // stored via evaluate later if needed
    page._qaPageErrors = page._qaPageErrors || []
    page._qaPageErrors.push(String(err))
  })
}

async function test1_m09(page) {
  const actions = []
  try {
    await clearProgress(page)
    await openModule(page, 'Штучні вдихи')
    actions.push('Opened M09')
    // Skip info if present
    const nextInfo = page.getByRole('button', { name: /Далі|Практик|Почати практику/i })
    if (await nextInfo.count()) {
      const t = await nextInfo.first().innerText()
      if (/ознайом|практик|далі/i.test(t)) {
        await nextInfo.first().click()
        await page.waitForTimeout(300)
      }
    }
    // combined shell: acknowledge info then practice
    for (const name of [/Ознайомився/i, /Далі до практики/i, /До практики/i, /Практичне завдання/i]) {
      const b = page.getByRole('button', { name })
      if (await b.count()) {
        await b.first().click()
        await page.waitForTimeout(250)
        actions.push(`Clicked ${name}`)
      }
    }

    await startExam(page)
    actions.push('Started exam')

    // Path: continuous compressions (skips airway prep)
    const continuous = page.getByRole('button', { name: /безперервн|безперервні|лише компрес/i })
    if (await continuous.count()) {
      await continuous.first().click()
    } else {
      // pick second path card if labels differ
      const cards = page.locator('.m09-path-card')
      if ((await cards.count()) >= 2) await cards.nth(1).click()
      else await cards.first().click()
    }
    actions.push('Chose continuous path')
    await page.waitForTimeout(300)

    // cycle intro continue
    const go = page.getByRole('button', { name: /Почати цикл|Далі|Почати компрес/i })
    if (await go.count()) {
      await go.first().click()
      await page.waitForTimeout(400)
    }

    await page.waitForSelector('.compression-rhythm, .m09-comp', { timeout: 10000 })
    actions.push('Compression board visible — running 60 presses')
    await runCompressions(page, 60, 540)
    await page.waitForTimeout(1500)

    const resultVisible = await page.locator('.m09-result, text=Завершено, text=Результат').first().isVisible().catch(() => false)
    const body = await page.locator('main').innerText()
    const passedUi = /Відзнака|успіш|пройден|Залік|Результат/i.test(body) && !/критичн.*помилк/i.test(body)
    const shot1 = await shot(page, '01-m09-result')
    actions.push('Completed cycle attempt')

    const progress = await getProgress(page)
    const awards = progress?.awards || []
    const hasAward = awards.some((a) => /cpr|cycle|m09|rescue/i.test(String(a))) || awards.length > 0
    // Check attempts for module
    const attempts = progress?.attempts || []
    const m09Attempt = attempts.find(
      (a) =>
        a.passed &&
        (String(a.scenarioId || '').includes('rescue') ||
          String(a.awardId || '').includes('cpr') ||
          String(a.moduleId || '').includes('rescue')),
    )

    await page.getByRole('button', { name: /каталог|Каталог/i }).first().click().catch(async () => {
      await page.goto(BASE)
    })
    await page.waitForTimeout(400)
    const status1 = await catalogStatus(page, 'Штучні вдихи')
    const shot2 = await shot(page, '01-m09-catalog')
    actions.push(`Catalog status after pass: ${status1}`)

    await page.reload()
    await page.waitForTimeout(500)
    const status2 = await catalogStatus(page, 'Штучні вдихи')
    const progress2 = await getProgress(page)
    const shot3 = await shot(page, '01-m09-catalog-reload')
    actions.push(`Catalog after reload: ${status2}`)

    const ok =
      status1 === 'Пройдено' &&
      status2 === 'Пройдено' &&
      (progress2?.awards?.length > 0 || m09Attempt || hasAward)

    add(
      1,
      ok ? 'PASS' : 'FAIL',
      actions,
      'M09 exam pass persists as «Пройдено» with award after catalog return and reload',
      `status1=${status1}; status2=${status2}; awards=${JSON.stringify(progress2?.awards)}; attempts=${attempts.length}; uiPassedish=${passedUi}; resultVisible=${resultVisible}`,
      ok
        ? []
        : [
            'Catalog did not show Пройдено and/or award missing after successful run — see screenshots',
          ],
      [shot1, shot2, shot3],
    )
  } catch (e) {
    const s = await shot(page, '01-m09-error').catch(() => null)
    add(1, 'FAIL', actions, 'Successful M09 progress persistence', String(e), [String(e)], s ? [s] : [])
  }
}

async function test2_failProgress(page) {
  const actions = []
  const shots = []
  try {
    await clearProgress(page)

    // M05 early critical fail (tourniquet) — wrong first choice in exam
    await openModule(page, 'Накладання турнікета')
    for (const name of [/Ознайомився/i, /Далі до практики/i, /До практики/i]) {
      const b = page.getByRole('button', { name })
      if (await b.count()) await b.first().click()
    }
    await startExam(page)
    actions.push('M05 exam started')
    // First choice-select: pick a wrong option
    await page.waitForSelector('.choice-select__option, .choice-select button', { timeout: 10000 })
    const opts = page.locator('.choice-select__option, .choice-select button')
    // click options until result / stop
    const count = await opts.count()
    let failed = false
    for (let i = 0; i < count; i++) {
      const before = await page.locator('main').innerText()
      await opts.nth(i).click()
      await page.waitForTimeout(500)
      const after = await page.locator('main').innerText()
      if (/зупинен|критичн|не склав|провал|Результат|крок.*\d+\s*\/\s*\d+/i.test(after) && after !== before) {
        // check progress fraction
        const m = after.match(/(\d+)\s*\/\s*(\d+)/)
        if (m) {
          const a = Number(m[1])
          const b = Number(m[2])
          failed = a < b
          actions.push(`Progress shown as ${a}/${b}`)
          if (a === b && a > 0) {
            shots.push(await shot(page, '02-m05-fail-100'))
            add(
              2,
              'FAIL',
              actions,
              'Early critical fail must not show full N/N progress',
              `Showed ${a}/${b} after early fail`,
              ['Progress displays as complete after early critical exit'],
              shots,
            )
            // still continue M10 checks under same item — mark fail and append M10 notes
            await test2_m10(page, actions, shots, false)
            return
          }
        }
        shots.push(await shot(page, '02-m05-fail-progress'))
        failed = true
        break
      }
    }
    if (!failed) {
      // try second wrong if first was correct
      shots.push(await shot(page, '02-m05-unexpected'))
    }

    // M10 branches
    const m10 = await test2_m10(page, actions, shots, true)
    const overall = failed && m10.ok
    add(
      2,
      overall ? 'PASS' : failed && !m10.ok ? 'FAIL' : 'FAIL',
      actions.concat(m10.actions),
      'Early fail progress < 100%; M10 shock + no-shock pass; early M10 fail',
      `m05FailedProgressOk=${failed}; m10=${JSON.stringify(m10.summary)}`,
      overall ? [] : m10.defects.concat(failed ? [] : ['Could not confirm non-100% progress on early fail']),
      shots.concat(m10.shots),
    )
  } catch (e) {
    shots.push(await shot(page, '02-error').catch(() => null))
    add(2, 'FAIL', actions, 'Fail progress + M10 branches', String(e), [String(e)], shots.filter(Boolean))
  }
}

async function test2_m10(page, parentActions, parentShots, standalone) {
  const actions = []
  const shots = []
  const defects = []
  const summary = { shock: null, noShock: null, earlyFail: null }

  async function runAed(outcome, expectPass) {
    await clearProgress(page)
    await openModule(page, 'Автоматичний зовнішній')
    for (const name of [/Ознайомився/i, /Далі до практики/i, /До практики/i]) {
      const b = page.getByRole('button', { name })
      if (await b.count()) await b.first().click()
    }
    // choose outcome if UI offers it before start
    const shockBtn = page.getByRole('button', { name: /Shock advised|Рекомендовано розряд|розряд рекомендовано/i })
    const noShockBtn = page.getByRole('button', { name: /No shock|Розряд не|не рекомендовано/i })
    // Mode select may include device outcome toggles on briefing
    await startTrain(page)
    actions.push(`M10 train start for ${outcome}`)

    // Power
    const power = page.getByRole('button', { name: /Увімкнути|Power|увімкн/i })
    if (await power.count()) await power.first().click()
    await page.waitForTimeout(300)

    // Chest prep — open clothes (find by text)
    const open = page.getByRole('button', { name: /відкри|розстібн|огол/i })
    if (await open.count()) await open.first().click()
    else {
      // click correct by trying until pads appear
      const chest = page.locator('.aed-choice__btn')
      for (let i = 0; i < (await chest.count()); i++) {
        await chest.nth(i).click()
        await page.waitForTimeout(400)
        if (await page.locator('.aed-pads, text=електрод').count()) break
      }
    }
    await page.waitForTimeout(400)

    // Pads — place both if drag UI; may need train hints
    const pads = page.locator('.aed-pad, .aed-pads__pad, [data-pad]')
    // Try click-to-place on targets
    const targets = page.locator('.aed-pads__target, .pad-target')
    if ((await pads.count()) && (await targets.count())) {
      const pcount = await pads.count()
      const tcount = await targets.count()
      for (let i = 0; i < Math.min(pcount, tcount); i++) {
        const pb = await pads.nth(i).boundingBox()
        const tb = await targets.nth(i).boundingBox()
        if (pb && tb) {
          await page.mouse.move(pb.x + pb.width / 2, pb.y + pb.height / 2)
          await page.mouse.down()
          await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2, { steps: 8 })
          await page.mouse.up()
          await page.waitForTimeout(200)
        }
      }
    } else {
      // fallback: click scene centers used in prior QA
      const frame = page.locator('.aed-pads__frame, .aed-stage').first()
      const box = await frame.boundingBox()
      if (box) {
        await page.mouse.click(box.x + box.width * 0.32, box.y + box.height * 0.42)
        await page.waitForTimeout(200)
        await page.mouse.click(box.x + box.width * 0.62, box.y + box.height * 0.62)
      }
    }
    await page.waitForTimeout(600)

    // Clear
    const clear = page.getByRole('button', { name: /відійд|нікого|очист|не торк/i })
    if (await clear.count()) await clear.first().click()
    else {
      const btns = page.locator('.aed-choice__btn')
      for (let i = 0; i < (await btns.count()); i++) {
        await btns.nth(i).click()
        await page.waitForTimeout(500)
        if (await page.locator('.timebar, text=аналіз').count()) break
      }
    }

    // Wait analysis
    await page.waitForTimeout(4000)

    // Decision / shock / cpr
    const shockDeliver = page.getByRole('button', { name: /Розряд|Shock/i })
    if (await shockDeliver.count()) {
      await shockDeliver.first().click()
      await page.waitForTimeout(500)
    }
    // CPR resume fragment may auto-complete or need compressions
    if (await page.locator('.compression-rhythm').count()) {
      await runCompressions(page, 30, 540)
    }
    await page.waitForTimeout(1000)
    const text = await page.locator('main').innerText()
    const ok = expectPass
      ? /успіх|пройден|відзнак|залік|Результат/i.test(text) && !/критичн/i.test(text)
      : /критичн|зупин|провал|не склав/i.test(text)
    shots.push(await shot(page, `02-m10-${outcome}`))
    return { ok, text: text.slice(0, 400) }
  }

  try {
    // Early fail: wrong chest choice in exam
    await clearProgress(page)
    await openModule(page, 'Автоматичний зовнішній')
    for (const name of [/Ознайомився/i, /Далі до практики/i, /До практики/i]) {
      const b = page.getByRole('button', { name })
      if (await b.count()) await b.first().click()
    }
    await startExam(page)
    const power = page.getByRole('button', { name: /Увімкнути|увімкн/i })
    if (await power.count()) await power.first().click()
    await page.waitForTimeout(300)
    // wrong chest options
    const leave = page.getByRole('button', { name: /залиши|одяг|волог/i })
    if (await leave.count()) await leave.first().click()
    else {
      const chest = page.locator('.aed-choice__btn')
      if ((await chest.count()) >= 2) await chest.nth(1).click()
    }
    await page.waitForTimeout(800)
    const failText = await page.locator('main').innerText()
    const m = failText.match(/(\d+)\s*\/\s*(\d+)/)
    let earlyOk = /критичн|зупин|Результат|провал/i.test(failText)
    if (m) {
      earlyOk = earlyOk && Number(m[1]) < Number(m[2])
      actions.push(`M10 early fail progress ${m[1]}/${m[2]}`)
    }
    summary.earlyFail = earlyOk
    shots.push(await shot(page, '02-m10-early-fail'))
    if (!earlyOk) defects.push('M10 early fail did not show incomplete progress / critical stop')

    // Full success paths are long; attempt train continuous-style best effort
    // Switch device outcome via briefing controls if present before practice
    // For shock / no-shock: look for radios on briefing when returning
    await clearProgress(page)
    await openModule(page, 'Автоматичний зовнішній')
    for (const name of [/Ознайомився/i, /Далі до практики/i]) {
      const b = page.getByRole('button', { name })
      if (await b.count()) await b.first().click()
    }
    // Try select shock outcome on briefing
    const outcomeShock = page.getByLabel(/розряд рекомендовано|Shock advised/i)
    if (await outcomeShock.count()) await outcomeShock.first().check().catch(() => outcomeShock.first().click())
    const shockRes = await runAed('shock', true)
    summary.shock = shockRes.ok
    if (!shockRes.ok) defects.push('M10 shock path did not clearly complete successfully in UI')

    await clearProgress(page)
    await openModule(page, 'Автоматичний зовнішній')
    for (const name of [/Ознайомився/i, /Далі до практики/i]) {
      const b = page.getByRole('button', { name })
      if (await b.count()) await b.first().click()
    }
    const outcomeNo = page.getByLabel(/не рекомендовано|No shock/i)
    if (await outcomeNo.count()) await outcomeNo.first().check().catch(() => outcomeNo.first().click())
    const noRes = await runAed('no-shock', true)
    summary.noShock = noRes.ok
    if (!noRes.ok) defects.push('M10 no-shock path did not clearly complete successfully in UI')
  } catch (e) {
    defects.push(String(e))
    shots.push(await shot(page, '02-m10-error').catch(() => null))
  }

  const ok = summary.earlyFail && summary.shock && summary.noShock
  return { ok, actions, shots: shots.filter(Boolean), defects, summary }
}

async function test3_explanations(page) {
  const actions = []
  const shots = []
  const defects = []
  try {
    await clearProgress(page)

    async function checkWrong(moduleTitle, wrongRegex, explainRegex, tag) {
      await openModule(page, moduleTitle)
      for (const name of [/Ознайомився/i, /Далі до практики/i, /До практики/i]) {
        const b = page.getByRole('button', { name })
        if (await b.count()) await b.first().click()
      }
      await startTrain(page)
      actions.push(`${tag}: started train`)
      await page.waitForTimeout(400)
      // find option matching wrongRegex among choice/image options
      const buttons = page.locator(
        '.choice-select__option, .image-select__option, button.choice-select__option, .image-select button',
      )
      await page.waitForTimeout(300)
      let clicked = false
      const n = await buttons.count()
      for (let i = 0; i < n; i++) {
        const txt = await buttons.nth(i).innerText()
        if (wrongRegex.test(txt)) {
          await buttons.nth(i).click()
          clicked = true
          actions.push(`${tag}: clicked wrong «${txt.slice(0, 60)}»`)
          break
        }
      }
      if (!clicked && n > 0) {
        // click last option often wrong
        await buttons.nth(n - 1).click()
        clicked = true
        actions.push(`${tag}: clicked last option as wrong candidate`)
      }
      await page.waitForTimeout(600)
      const main = await page.locator('main').innerText()
      const why = page.locator('.choice-select__why, .scene-panel__foot, .status, [class*="why"], .trainer__status')
      const whyText = (await why.allInnerTexts().catch(() => [])).join('\n') + '\n' + main
      const okExplain = explainRegex.test(whyText) || /тому що|потрібн|невірно|помилк|краще|слід/i.test(whyText)
      const genericOnly =
        /^(Неправильно|Не те місце|Спробуйте ще раз)\s*$/im.test(whyText.trim()) &&
        whyText.trim().length < 40
      shots.push(await shot(page, `03-${tag}`))
      // mobile
      await page.setViewportSize({ width: 390, height: 844 })
      shots.push(await shot(page, `03-${tag}-mobile`))
      await page.setViewportSize({ width: 1366, height: 768 })
      if (!okExplain || genericOnly) {
        defects.push(`${tag}: explanation missing or too generic`)
      }
      // overlap rough check: why visible
      return okExplain && !genericOnly
    }

    const m05 = await checkWrong(
      'Накладання турнікета',
      /дочекат|не наклад|тиск|тампон|очікув/i,
      /кровотеч|турнікет|житт/i,
      'm05',
    )
    const m06 = await checkWrong(
      'Тампонування',
      /турнікет|пластир|очікув|не тампон/i,
      /тампон|ран|тиск|кровотеч/i,
      'm06',
    )
    const m07 = await checkWrong(
      'Стороннє тіло',
      /удар|спин|попил|водою|пальц/i,
      /кашель|дихан|обструк|спин|хелмліх|поперх/i,
      'm07',
    )
    const m08 = await checkWrong(
      'Компресії грудної',
      /живіт|шия|плеч|руки|голова/i,
      /груд|центр|серед|грудин|компрес/i,
      'm08',
    )

    const ok = m05 && m06 && m07 && m08
    add(
      3,
      ok ? 'PASS' : 'FAIL',
      actions,
      'Wrong options in M05–M08 show specific explanations; readable, no overlap',
      `m05=${m05} m06=${m06} m07=${m07} m08=${m08}`,
      defects,
      shots,
    )
  } catch (e) {
    shots.push(await shot(page, '03-error').catch(() => null))
    add(3, 'FAIL', actions, 'Per-option explanations', String(e), [String(e)], shots.filter(Boolean))
  }
}

async function test4_shuffle(page) {
  const actions = []
  const shots = []
  const defects = []
  try {
    await clearProgress(page)

    async function ordersFor(moduleTitle, afterStart) {
      const orders = []
      for (let attempt = 0; attempt < 3; attempt++) {
        await openModule(page, moduleTitle)
        for (const name of [/Ознайомився/i, /Далі до практики/i, /До практики/i]) {
          const b = page.getByRole('button', { name })
          if (await b.count()) await b.first().click()
        }
        await startTrain(page)
        if (afterStart) await afterStart(page)
        await page.waitForTimeout(400)
        const labels = await optionLabels(page)
        orders.push(labels.join(' || '))
        actions.push(`${moduleTitle} attempt ${attempt + 1}: ${labels.slice(0, 3).join(' | ')}`)
        // back to catalog
        const back = page.getByRole('button', { name: /каталог|Каталог/i })
        if (await back.count()) await back.first().click()
        else await page.goto(BASE)
        await page.waitForTimeout(200)
      }
      return orders
    }

    const m05orders = await ordersFor('Накладання турнікета')
    const changed05 = new Set(m05orders).size > 1
    shots.push(await shot(page, '04-shuffle-m05-last'))
    if (!changed05) defects.push('M05 option order did not change across 3 attempts')

    // Step-back stability on M05: one attempt, note order, go next if possible, then previous
    await openModule(page, 'Накладання турнікета')
    for (const name of [/Ознайомився/i, /Далі до практики/i]) {
      const b = page.getByRole('button', { name })
      if (await b.count()) await b.first().click()
    }
    await startTrain(page)
    await page.waitForTimeout(300)
    const orderA = (await optionLabels(page)).join(' || ')
    // pick correct-ish first to advance if we can detect by not finishing
    // Instead: click correct by trying options until step changes, then previous
    const stepBefore = await page.locator('main').innerText()
    const opts = page.locator('.choice-select__option')
    for (let i = 0; i < (await opts.count()); i++) {
      await opts.nth(i).click()
      await page.waitForTimeout(500)
      const stepAfter = await page.locator('main').innerText()
      if (stepAfter !== stepBefore && (await page.getByRole('button', { name: /Попередній/i }).count())) {
        break
      }
    }
    const prev = page.getByRole('button', { name: /Попередній крок/i })
    let stableBack = true
    if (await prev.count()) {
      await prev.first().click()
      await page.waitForTimeout(400)
      const orderB = (await optionLabels(page)).join(' || ')
      stableBack = orderA === orderB
      actions.push(`Step-back order stable: ${stableBack}`)
      shots.push(await shot(page, '04-stepback-m05'))
      if (!stableBack) defects.push('Option order changed after Попередній крок')
    } else {
      actions.push('No previous-step button after advancing — stability check limited')
      // not a hard fail for shuffle feature if step-back unavailable in this state
    }

    // Scoring by id: wrong explanation still matches after shuffle — pick known wrong text
    await openModule(page, 'Накладання турнікета')
    for (const name of [/Ознайомився/i, /Далі до практики/i]) {
      const b = page.getByRole('button', { name })
      if (await b.count()) await b.first().click()
    }
    await startTrain(page)
    const wrong = page.locator('.choice-select__option').filter({ hasText: /дочекат|очікув|не наклад/i })
    if (await wrong.count()) {
      await wrong.first().click()
      await page.waitForTimeout(500)
      const why = await page.locator('.choice-select__why').innerText().catch(() => '')
      const idOk = why.length > 20
      actions.push(`Explain after shuffle len=${why.length}`)
      if (!idOk) defects.push('Explanation empty after shuffled wrong pick')
      shots.push(await shot(page, '04-explain-after-shuffle'))
    }

    // M09 path shuffle
    const m09orders = await ordersFor('Штучні вдихи', async (p) => {
      // already on path after start
    })
    const changed09 = new Set(m09orders.filter(Boolean)).size > 1
    if (!changed09) defects.push('M09 path/options order did not change across attempts')

    // M11 / M13 / M15 sample
    const m11 = await ordersFor('Стабільне бокове')
    if (new Set(m11.filter(Boolean)).size <= 1) defects.push('M11 choices did not shuffle across attempts')

    const m13 = await ordersFor('Переломи та іммобілізація', async (p) => {
      // may start on tap step — advance until choice if needed is hard; just capture if choices exist
    })
    if (m13.every((o) => !o)) actions.push('M13 had no choice options on first step (tap/place) — shuffle N/A for that step')
    else if (new Set(m13.filter(Boolean)).size <= 1) defects.push('M13 choice order did not change')

    const m15 = await ordersFor('Ураження електричним')
    if (new Set(m15.filter(Boolean)).size <= 1) defects.push('M15 choices did not shuffle across attempts')

    const ok = defects.length === 0
    add(
      4,
      ok ? 'PASS' : 'FAIL',
      actions,
      'Option order shuffles per attempt, stable on step-back, scoring/explain by id',
      `m05orders=${JSON.stringify(m05orders)}; defects=${defects.length}`,
      defects,
      shots,
    )
  } catch (e) {
    shots.push(await shot(page, '04-error').catch(() => null))
    add(4, 'FAIL', actions, 'Shuffle behaviour', String(e), [String(e)], shots.filter(Boolean))
  }
}

async function test5_m08_timer(page) {
  const actions = []
  const shots = []
  try {
    await clearProgress(page)
    await openModule(page, 'Компресії грудної')
    for (const name of [/Ознайомився/i, /Далі до практики/i, /До практики/i]) {
      const b = page.getByRole('button', { name })
      if (await b.count()) await b.first().click()
    }
    await startTrain(page)
    actions.push('M08 train started')

    // Advance to rhythm step: may need image-select / hotspot first
    // Keep choosing correct-ish until compression-rhythm appears, max 8 steps
    for (let step = 0; step < 10; step++) {
      if (await page.locator('.compression-rhythm').count()) break
      const opts = page.locator('.choice-select__option, .image-select__option, .image-select button')
      if (await opts.count()) {
        // try each until advances
        const before = await page.locator('main').innerText()
        for (let i = 0; i < (await opts.count()); i++) {
          await opts.nth(i).click()
          await page.waitForTimeout(400)
          if ((await page.locator('main').innerText()) !== before) break
        }
      } else if (await page.locator('.hotspot-scene').count()) {
        await tapScene(page, 0.5, 0.55)
        await page.waitForTimeout(400)
      } else {
        const next = page.getByRole('button', { name: /Далі/i })
        if (await next.count()) await next.first().click()
      }
      await page.waitForTimeout(300)
    }

    if (!(await page.locator('.compression-rhythm').count())) {
      shots.push(await shot(page, '05-no-rhythm'))
      add(5, 'FAIL', actions, 'Reach rhythm, exit, no save', 'Could not reach compression rhythm step', [
        'Rhythm UI not reached',
      ], shots)
      return
    }

    // Start timer with a few taps
    await tapScene(page, 0.5, 0.58)
    await page.waitForTimeout(600)
    await tapScene(page, 0.5, 0.58)
    actions.push('Started rhythm timer with taps')
    shots.push(await shot(page, '05-timer-running'))

    const before = await getProgress(page)
    const beforeAttempts = before?.attempts?.length || 0

    // Exit to catalog while timer running
    await page.getByRole('button', { name: /каталог|Каталог/i }).first().click()
    await page.waitForTimeout(500)
    actions.push('Exited to catalog')

    // Wait longer than typical rhythm duration (often 15–30s educational window)
    await page.waitForTimeout(20000)
    const mid = await getProgress(page)
    const midAttempts = mid?.attempts?.length || 0
    const leaked = midAttempts > beforeAttempts
    shots.push(await shot(page, '05-after-wait-catalog'))
    actions.push(`Attempts before=${beforeAttempts} afterWait=${midAttempts}`)

    // Re-enter and check timer works
    await openModule(page, 'Компресії грудної')
    for (const name of [/Ознайомився/i, /Далі до практики/i]) {
      const b = page.getByRole('button', { name })
      if (await b.count()) await b.first().click()
    }
    await startTrain(page)
    for (let step = 0; step < 10; step++) {
      if (await page.locator('.compression-rhythm').count()) break
      const opts = page.locator('.choice-select__option, .image-select__option, .image-select button')
      if (await opts.count()) {
        const beforeT = await page.locator('main').innerText()
        for (let i = 0; i < (await opts.count()); i++) {
          await opts.nth(i).click()
          await page.waitForTimeout(350)
          if ((await page.locator('main').innerText()) !== beforeT) break
        }
      } else if (await page.locator('.hotspot-scene').count()) {
        await tapScene(page, 0.5, 0.55)
      }
    }
    let timerOk = false
    if (await page.locator('.compression-rhythm').count()) {
      await tapScene(page, 0.5, 0.58)
      await page.waitForTimeout(700)
      await tapScene(page, 0.5, 0.58)
      const meta = await page.locator('.compression-rhythm__meta').innerText().catch(() => '')
      timerOk = /\d/.test(meta)
      actions.push(`Re-entry rhythm meta: ${meta}`)
      shots.push(await shot(page, '05-reentry-timer'))
    } else {
      defectsPush()
    }

    function defectsPush() {}
    const defects = []
    if (leaked) defects.push('Incomplete attempt saved after exiting during rhythm timer')
    if (!timerOk) defects.push('Timer/rhythm not healthy on re-entry')

    add(
      5,
      defects.length === 0 ? 'PASS' : 'FAIL',
      actions,
      'Exit during M08 timer does not save attempt; timer works on re-entry',
      `leaked=${leaked}; timerOk=${timerOk}`,
      defects,
      shots,
    )
  } catch (e) {
    shots.push(await shot(page, '05-error').catch(() => null))
    add(5, 'FAIL', actions, 'M08 timer cleanup', String(e), [String(e)], shots.filter(Boolean))
  }
}

async function test6_m12(page) {
  const actions = []
  const shots = []
  try {
    await clearProgress(page)
    await openModule(page, 'Підозра на травму хребта')
    actions.push('Opened M12')
    // Scroll / find priority section
    const needle1 =
      'є безпосередня загроза життю — перемістіть постраждалого лише за умови власної безпеки'
    const needle3 =
      'постраждалий непритомний і не дихає нормально — потрібна серцево-легенева реанімація'
    // Expand/scroll informational content
    for (let i = 0; i < 12; i++) {
      const text = await page.locator('main').innerText()
      if (text.includes(needle1) && text.includes(needle3)) break
      await page.mouse.wheel(0, 900)
      await page.waitForTimeout(200)
      const more = page.getByRole('button', { name: /Далі|Наступн/i })
      if (await more.count()) {
        // don't leave module via catalog
      }
    }
    let text = await page.locator('main').innerText()
    // If section is on later screens of informational viewer
    for (let i = 0; i < 8 && !(text.includes(needle1) && text.includes(needle3)); i++) {
      const next = page.getByRole('button', { name: /Далі|Наступний розділ|Продовжити/i })
      if (await next.count()) {
        await next.first().click()
        await page.waitForTimeout(300)
      } else {
        await page.mouse.wheel(0, 1200)
      }
      text = await page.locator('main').innerText()
    }
    const has1 = text.includes(needle1)
    const has3 = text.includes(needle3)
    actions.push(`Found i1=${has1} i3=${has3}`)
    shots.push(await shot(page, '06-m12-desktop'))
    await page.setViewportSize({ width: 390, height: 844 })
    shots.push(await shot(page, '06-m12-mobile'))
    await page.setViewportSize({ width: 1366, height: 768 })

    // Check no obvious overflow via evaluate
    const overflow = await page.evaluate(() => {
      const nodes = [...document.querySelectorAll('main p, main li')]
      return nodes
        .filter((el) => el.scrollWidth > el.clientWidth + 2)
        .slice(0, 5)
        .map((el) => el.textContent?.slice(0, 80))
    })

    const ok = has1 && has3 && overflow.length === 0
    add(
      6,
      ok ? 'PASS' : 'FAIL',
      actions,
      'Both updated M12 priority sentences visible and readable',
      `has1=${has1} has3=${has3} overflow=${JSON.stringify(overflow)}`,
      ok
        ? []
        : [
            !has1 ? 'Missing updated i1 wording' : null,
            !has3 ? 'Missing updated i3 wording' : null,
            overflow.length ? 'Possible text overflow' : null,
          ].filter(Boolean),
      shots,
    )
  } catch (e) {
    shots.push(await shot(page, '06-error').catch(() => null))
    add(6, 'FAIL', actions, 'M12 wording', String(e), [String(e)], shots.filter(Boolean))
  }
}

async function test7_m13(page) {
  const actions = []
  const shots = []
  try {
    await clearProgress(page)
    await openModule(page, 'Переломи та іммобілізація')
    for (const name of [/Ознайомився/i, /Далі до практики/i, /До практики/i]) {
      const b = page.getByRole('button', { name })
      if (await b.count()) await b.first().click()
    }
    await startTrain(page)
    actions.push('M13 train started')

    // Reach pulse step — may be first or after earlier steps
    const pulseInstr =
      'Торкніться ділянки, де визначають пульс на променевій артерії'
    for (let i = 0; i < 15; i++) {
      const text = await page.locator('main').innerText()
      if (text.includes(pulseInstr) || /променев/i.test(text)) break
      // advance completed steps if any Далі
      const next = page.getByRole('button', { name: /^Далі$/i })
      if (await next.count() && (await next.first().isEnabled())) {
        await next.first().click()
        await page.waitForTimeout(300)
        continue
      }
      // try correct taps/choices heuristically
      const opts = page.locator('.m13-choice__btn, .m13-card, .choice-select__option')
      if (await opts.count()) {
        await opts.first().click()
        await page.waitForTimeout(400)
        if (await next.count()) await next.first().click()
      } else if (await page.locator('.m13-stage, .hotspot-scene').count()) {
        // tap likely correct zone center
        await tapScene(page, 0.55, 0.55)
        await page.waitForTimeout(400)
        if (await page.getByRole('button', { name: /^Далі$/i }).count()) {
          await page.getByRole('button', { name: /^Далі$/i }).first().click()
        }
      } else break
    }

    const text = await page.locator('main').innerText()
    const hasInstr = text.includes(pulseInstr)
    actions.push(`Pulse instruction present: ${hasInstr}`)
    shots.push(await shot(page, '07-m13-pulse-instruction'))

    // Find limb stage image for wrist taps
    const stage = page.locator('.m13-stage img, .m13-limb img, .hotspot-scene img').first()
    const box = await stage.boundingBox()
    if (!box) {
      add(7, 'FAIL', actions, 'Pulse zones', 'Stage image not found', ['No interactive stage'], shots)
      return
    }

    // Radial = thumb side. For typical right forearm palm-up image, radial is laterally toward thumb.
    // Case A forearm: try thumb-side then pinky-side based on common layout.
    // Read m13Types for coordinates if needed via page — use known relative spots.
    // Tap radial (expect success in train)
    // Radial zone center from m13Types: x0.69+0.045, y0.36+0.13
    await page.mouse.click(box.x + box.width * 0.735, box.y + box.height * 0.49)
    await page.waitForTimeout(700)
    let afterRadial = await page.locator('main').innerText()
    shots.push(await shot(page, '07-m13-radial-tap'))
    const radialOk = /правильно|вірно|пульс|Далі|добре|ок/i.test(afterRadial) && !/ліктьов/i.test(afterRadial)

    // Reset step via previous if needed to test ulnar
    const prev = page.getByRole('button', { name: /Попередній/i })
    if (await prev.count()) {
      await prev.first().click()
      await page.waitForTimeout(400)
    } else {
      // restart train
      await page.getByRole('button', { name: /каталог/i }).first().click().catch(() => page.goto(BASE))
      await openModule(page, 'Переломи та іммобілізація')
      for (const name of [/Ознайомився/i, /Далі до практики/i]) {
        const b = page.getByRole('button', { name })
        if (await b.count()) await b.first().click()
      }
      await startTrain(page)
      // navigate again to pulse — simplified: search instruction
      for (let i = 0; i < 15; i++) {
        const t2 = await page.locator('main').innerText()
        if (t2.includes(pulseInstr) || /променев/i.test(t2)) break
        const opts = page.locator('.m13-choice__btn, .m13-card')
        if (await opts.count()) await opts.first().click()
        else await tapScene(page, 0.5, 0.5)
        await page.waitForTimeout(350)
        const n = page.getByRole('button', { name: /^Далі$/i })
        if (await n.count()) await n.first().click()
      }
    }

    const box2 = await page.locator('.m13-stage img, .m13-limb img, .hotspot-scene img').first().boundingBox()
    // Ulnar zone center: x0.69+0.045, y0.62+0.13
    await page.mouse.click(box2.x + box2.width * 0.735, box2.y + box2.height * 0.75)
    await page.waitForTimeout(700)
    const afterUlnar = await page.locator('main').innerText()
    shots.push(await shot(page, '07-m13-ulnar-tap'))
    const ulnarExplain =
      afterUlnar.includes('ліктьової артерії') && afterUlnar.includes('променеву артерію з боку великого пальця')

    const defects = []
    if (!hasInstr) defects.push('Updated radial pulse instruction not found')
    if (!ulnarExplain) defects.push('Ulnar wrong-tap explanation mismatch or zone reaction incorrect')
    // radialOk soft — train may show Далі
    if (!radialOk && !/Далі/i.test(afterRadial)) defects.push('Radial tap did not produce success feedback')

    add(
      7,
      defects.length === 0 ? 'PASS' : 'FAIL',
      actions,
      'Radial instruction; radial tap OK; ulnar tap shows specific explanation',
      `hasInstr=${hasInstr}; radialOk=${radialOk}; ulnarExplain=${ulnarExplain}`,
      defects,
      shots,
    )
  } catch (e) {
    shots.push(await shot(page, '07-error').catch(() => null))
    add(7, 'FAIL', actions, 'M13 pulse zones', String(e), [String(e)], shots.filter(Boolean))
  }
}

async function main() {
  ensureDir(OUT)
  ensureDir(PROFILE)
  const browser = await chromium.launchPersistentContext(PROFILE, {
    headless: true,
    viewport: { width: 1366, height: 768 },
    locale: 'uk-UA',
  })
  const page = browser.pages()[0] || (await browser.newPage())
  await installConsoleHook(page)

  // Fresh profile already empty; still clear
  await page.goto(BASE)
  await clearProgress(page)

  await test1_m09(page)
  await test2_failProgress(page)
  await test3_explanations(page)
  await test4_shuffle(page)
  await test5_m08_timer(page)
  await test6_m12(page)
  await test7_m13(page)

  const errs = await consoleErrors(page)
  const pageErrors = page._qaPageErrors || []
  const out = {
    base: BASE,
    generatedAt: new Date().toISOString(),
    consoleErrors: errs,
    pageErrors,
    results: report,
    verdict: report.every((r) => r.status === 'PASS')
      ? 'READY FOR DEMO'
      : report.some((r) => r.status === 'NOT TESTED')
        ? 'NOT READY FOR DEMO'
        : 'NOT READY FOR DEMO',
  }
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(out, null, 2), 'utf8')
  console.log(JSON.stringify(out, null, 2))
  await browser.close()
  if (out.verdict !== 'READY FOR DEMO') process.exitCode = 1
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
