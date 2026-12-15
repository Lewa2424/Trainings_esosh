/**
 * M08 author QA — local evidence only (not a product test suite).
 * Requires: npm i -D playwright (not a product dependency) + system Chrome.
 * Usage (dev on :5180): node scripts/qa_m08.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.resolve(__dirname, '../../docs/qa/module-08')
fs.mkdirSync(outDir, { recursive: true })

const BASE = process.env.M08_BASE || 'http://localhost:5180/'
const report = { steps: [], defects: [], ok: true }

async function shot(page, name) {
  const file = path.join(outDir, name)
  await page.screenshot({ path: file, fullPage: true })
  report.steps.push({ shot: name, url: page.url() })
  return file
}

async function openM08(page) {
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page
    .locator('li', { hasText: 'Компресії грудної клітки' })
    .getByRole('button', { name: 'Відкрити' })
    .click()
  await page.waitForTimeout(400)
}

async function rhythmClicks(page, n, intervalMs, xRatio = 0.5, yRatio = 0.56) {
  const box = await page.locator('.hotspot-scene__frame').boundingBox()
  if (!box) throw new Error('missing hotspot frame')
  const x = box.x + box.width * xRatio
  const y = box.y + box.height * yRatio
  for (let i = 0; i < n; i++) {
    await page.mouse.click(x, y)
    await page.waitForTimeout(intervalMs)
  }
}

const browser = await chromium.launch({
  headless: true,
  channel: process.env.M08_CHROME_CHANNEL || 'chrome',
})
const context = await browser.newContext()
const page = await context.newPage()

try {
  // --- Info viewports ---
  for (const [w, h, tag] of [
    [1366, 768, '1366'],
    [1920, 1080, '1920'],
    [768, 1024, '768'],
    [390, 844, '390'],
  ]) {
    await page.setViewportSize({ width: w, height: h })
    await openM08(page)
    await shot(page, `01-info-${tag}.png`)
  }

  await page.setViewportSize({ width: 1366, height: 768 })
  await openM08(page)
  await page.getByRole('button', { name: 'Перейти до практики' }).click()
  await page.waitForTimeout(400)
  await shot(page, '02-practice-idle-1366.png')

  // --- Train happy path ---
  await page.getByRole('button', { name: 'Навчання' }).click()
  await page.getByRole('button', { name: 'Почати' }).click()
  await page.waitForTimeout(400)
  await shot(page, '03-hands-train-1366.png')

  await page.getByRole('option', { name: 'Варіант Б' }).click()
  await page.waitForTimeout(250)
  await shot(page, '03b-hands-wrong-1366.png')
  await page.getByRole('option', { name: 'Варіант А' }).click()
  await page.waitForTimeout(500)
  await shot(page, '04-zone-train-1366.png')

  let box = await page.locator('.hotspot-scene__frame').boundingBox()
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.88)
  await page.waitForTimeout(300)
  await shot(page, '04b-zone-wrong-1366.png')
  box = await page.locator('.hotspot-scene__frame').boundingBox()
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.56)
  await page.waitForTimeout(500)
  await shot(page, '04c-zone-ok-1366.png')
  const cont = page.getByRole('button', { name: 'Далі' })
  if (await cont.count()) await cont.click()
  await page.waitForTimeout(400)
  await shot(page, '05-rhythm-start-1366.png')

  await rhythmClicks(page, 30, 545)
  await page.waitForTimeout(800)
  await shot(page, '06-train-result-1366.png')
  const trainText = await page.locator('main').innerText()
  report.trainResult = trainText.includes('Завдання виконано') || trainText.includes('виконано')
  report.trainHasMeasuredNote = trainText.includes('Виміряно в тренажері')
  report.trainNoCm = !/\\b\\d+\\s*см\\b/i.test(trainText)
  if (!report.trainResult) {
    report.ok = false
    report.defects.push('Train path did not show success result')
  }
  if (!report.trainHasMeasuredNote) {
    report.defects.push('Missing measured-note on completion')
  }

  // --- Exam fail (wrong hands) ---
  await page.getByRole('button', { name: '← До каталогу' }).click().catch(async () => {
    await page.getByRole('button', { name: /каталог/i }).first().click()
  })
  await page.waitForTimeout(400)
  await openM08(page)
  await page.getByRole('button', { name: 'Перейти до практики' }).click()
  await page.waitForTimeout(300)
  await page.getByRole('button', { name: 'Перевірка' }).click()
  await page.getByRole('button', { name: 'Почати' }).click()
  await page.waitForTimeout(300)
  await shot(page, '07-exam-hands-1366.png')
  // exam should not show train hint revealing answer
  const examHandsText = await page.locator('.status').innerText()
  report.examHandsNoHintSpoil =
    !examHandsText.includes('П’ятка') && !examHandsText.includes("П'ятка")
  await page.getByRole('option', { name: 'Варіант В' }).click()
  await page.waitForTimeout(600)
  await shot(page, '08-exam-fail-1366.png')
  const failText = await page.locator('main').innerText()
  report.examFail = failText.includes('Спробуйте ще') || failText.includes('не виконано') || failText.includes('помил')
  report.examFailNoAward = !failText.includes('Відзнака') || failText.includes('Спробуйте')
  if (failText.includes('Відзнаку отримано') || /відзнака.*отриман/i.test(failText)) {
    report.ok = false
    report.defects.push('Award shown on failed exam')
  }

  // --- Exam pass ---
  await page.getByRole('button', { name: /каталог/i }).first().click()
  await page.waitForTimeout(300)
  await openM08(page)
  await page.getByRole('button', { name: 'Перейти до практики' }).click()
  await page.waitForTimeout(300)
  await page.getByRole('button', { name: 'Перевірка' }).click()
  await page.getByRole('button', { name: 'Почати' }).click()
  await page.waitForTimeout(300)
  await page.getByRole('option', { name: 'Варіант А' }).click()
  await page.waitForTimeout(400)
  box = await page.locator('.hotspot-scene__frame').boundingBox()
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.56)
  await page.waitForTimeout(400)
  // exam hotspot may complete without Далі
  if (await page.getByRole('button', { name: 'Далі' }).count()) {
    await page.getByRole('button', { name: 'Далі' }).click()
  }
  await page.waitForTimeout(400)
  await shot(page, '09-exam-rhythm-1366.png')
  // rate should be hidden in exam metrics (no / хв label near Темп during run)
  const side = await page.locator('.side-panel, .panel').nth(1).innerText().catch(() => '')
  report.examNoLiveRate = !side.includes('Темп')
  await rhythmClicks(page, 30, 545)
  await page.waitForTimeout(900)
  await shot(page, '10-exam-pass-1366.png')
  const passText = await page.locator('main').innerText()
  report.examPass = passText.includes('Відзнака') || passText.includes('виконано')
  if (!report.examPass) {
    report.ok = false
    report.defects.push('Exam pass path did not grant/show success')
  }

  // --- Fast rhythm fail fragment (train reset) ---
  await page.getByRole('button', { name: /каталог/i }).first().click()
  await openM08(page)
  await page.getByRole('button', { name: 'Перейти до практики' }).click()
  await page.getByRole('button', { name: 'Навчання' }).click()
  await page.getByRole('button', { name: 'Почати' }).click()
  await page.getByRole('option', { name: 'Варіант А' }).click()
  await page.waitForTimeout(400)
  box = await page.locator('.hotspot-scene__frame').boundingBox()
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.56)
  await page.waitForTimeout(300)
  if (await page.getByRole('button', { name: 'Далі' }).count()) {
    await page.getByRole('button', { name: 'Далі' }).click()
  }
  await page.waitForTimeout(300)
  await rhythmClicks(page, 30, 300) // too fast (~200 bpm)
  await page.waitForTimeout(700)
  await shot(page, '11-train-fast-fail-1366.png')
  const fastText = await page.locator('main').innerText()
  report.fastFail = fastText.includes('Спробуйте') || fastText.includes('✗')
  await shot(page, '12-console-placeholder.png')

  const consoleErrors = []
  page.on('pageerror', (e) => consoleErrors.push(String(e)))
  report.consoleErrors = consoleErrors

  // Mobile hands/rhythm glance
  await page.setViewportSize({ width: 390, height: 844 })
  await openM08(page)
  await page.getByRole('button', { name: 'Перейти до практики' }).click()
  await page.getByRole('button', { name: 'Навчання' }).click()
  await page.getByRole('button', { name: 'Почати' }).click()
  await page.waitForTimeout(300)
  await shot(page, '13-hands-train-390.png')

  fs.writeFileSync(
    path.join(outDir, 'qa-run-report.json'),
    JSON.stringify(report, null, 2),
    'utf8',
  )
  console.log(JSON.stringify(report, null, 2))
} catch (err) {
  report.ok = false
  report.defects.push(String(err?.stack || err))
  fs.writeFileSync(
    path.join(outDir, 'qa-run-report.json'),
    JSON.stringify(report, null, 2),
    'utf8',
  )
  console.error(err)
  process.exitCode = 1
} finally {
  await browser.close()
}
