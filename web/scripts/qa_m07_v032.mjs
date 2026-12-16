import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'

const out = path.resolve('E:/Programming/Trainings/docs/qa/module-07/v032')
fs.mkdirSync(out, { recursive: true })

const shot = async (page, name) => {
  await page.screenshot({ path: path.join(out, name), fullPage: false })
}

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })

await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' })
await page.locator('li').filter({ hasText: '07' }).getByRole('button', { name: 'Відкрити' }).click()
await page.waitForTimeout(400)
await shot(page, '01-info-1366.png')

const practice = page.getByRole('button', { name: /практик|Перейти/i })
if (await practice.count()) await practice.first().click()
await page.waitForTimeout(300)
const ack = page.getByRole('button', { name: /Ознайомився|практики/i })
if (await ack.count()) await ack.first().click()
await page.waitForTimeout(200)
await page.getByRole('button', { name: 'Почати' }).click()
await page.waitForTimeout(300)

await page.getByRole('option', { name: /Часткова/ }).click()
await page.waitForTimeout(200)
await page.getByRole('option', { name: /Заохочувати/ }).click()
await page.waitForTimeout(200)
await page.getByRole('option', { name: /Повна обструкція/ }).click()
await page.waitForTimeout(200)
await shot(page, '03-prep-1366.png')
await page.getByRole('option', { name: /Залучити оточуючих/ }).click()
await page.waitForTimeout(400)
await shot(page, '04-backblows-0-1366.png')

const frame = page.locator('.series-tap__frame')
const box = await frame.boundingBox()
for (let i = 0; i < 5; i++) {
  await page.mouse.click(box.x + box.width * 0.52, box.y + box.height * 0.34)
  await page.waitForTimeout(480)
  if (i === 0) await shot(page, '04b-backblows-strike-1366.png')
}
await page.waitForTimeout(300)
await shot(page, '04c-backblows-done-1366.png')
await page.getByRole('button', { name: 'Далі' }).click()
await page.waitForTimeout(200)
await page.getByRole('option', { name: /зберігаються/ }).click()
await page.waitForTimeout(300)
await shot(page, '05-hands-1366.png')

const handImgs = await page.locator('img').evaluateAll((els) =>
  els.map((e) => (e.getAttribute('src') || '').split('/').pop()),
)

await page.getByRole('option', { name: /Між пупком/ }).click()
await page.waitForTimeout(400)
await shot(page, '06-thrust-1366.png')

const tbox = await page.locator('.thrust-gesture__frame').boundingBox()
for (let i = 0; i < 3; i++) {
  const sx = tbox.x + tbox.width * 0.48
  const sy = tbox.y + tbox.height * 0.62
  await page.mouse.move(sx, sy)
  await page.mouse.down()
  await page.mouse.move(sx, sy - tbox.height * 0.18, { steps: 8 })
  await page.mouse.up()
  await page.waitForTimeout(400)
}
await page.waitForTimeout(400)
await shot(page, '06b-thrust-cleared-1366.png')

if (await page.getByRole('button', { name: 'Далі' }).count()) {
  await page.getByRole('button', { name: 'Далі' }).click()
}
await page.waitForTimeout(200)
if (await page.getByRole('option', { name: /відновлено/i }).count()) {
  await page.getByRole('option', { name: /відновлено/i }).click()
}
await page.waitForTimeout(200)

for (let i = 0; i < 8; i++) {
  if (await page.getByRole('option').count()) {
    const texts = await page.getByRole('option').allTextContents()
    const prefer = texts.findIndex((t) =>
      /не повтор|СЛР|втрат|свідомост|спостеріг|не викону|виклик/i.test(t),
    )
    const idx = prefer >= 0 ? prefer : 0
    await page.getByRole('option').nth(idx).click()
    await page.waitForTimeout(250)
  } else if (await page.getByRole('button', { name: 'Далі' }).count()) {
    await page.getByRole('button', { name: 'Далі' }).click()
    await page.waitForTimeout(250)
  } else break
}
await shot(page, '08-train-end-or-progress-1366.png')

await page.setViewportSize({ width: 390, height: 844 })
await page.getByRole('button', { name: 'Скинути' }).click().catch(() => {})
await page.waitForTimeout(200)
if (await page.getByRole('button', { name: 'Почати' }).count()) {
  await page.getByRole('button', { name: 'Почати' }).click()
}
for (const re of [
  /Часткова/,
  /Заохочувати/,
  /Повна обструкція/,
  /Залучити оточуючих/,
]) {
  if (await page.getByRole('option', { name: re }).count()) {
    await page.getByRole('option', { name: re }).click()
    await page.waitForTimeout(250)
  }
}
if (await page.locator('.series-tap__frame').count()) {
  const b = await page.locator('.series-tap__frame').boundingBox()
  for (let i = 0; i < 5; i++) {
    await page.mouse.click(b.x + b.width * 0.52, b.y + b.height * 0.34)
    await page.waitForTimeout(480)
  }
  if (await page.getByRole('button', { name: 'Далі' }).count())
    await page.getByRole('button', { name: 'Далі' }).click()
  if (await page.getByRole('option', { name: /зберігаються/ }).count())
    await page.getByRole('option', { name: /зберігаються/ }).click()
}
await page.waitForTimeout(300)
await shot(page, '05-hands-390.png')

await page.setViewportSize({ width: 1366, height: 768 })
await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' })
await page.locator('li').filter({ hasText: '07' }).getByRole('button', { name: 'Відкрити' }).click()
await page.waitForTimeout(300)
const toPractice = page.getByRole('button', { name: /практик|Перейти/i })
if (await toPractice.count()) await toPractice.first().click()
await page.waitForTimeout(200)
await page.getByRole('button', { name: 'Перевірка' }).click()
await page.getByRole('button', { name: 'Почати' }).click()
await page.waitForTimeout(200)
for (const re of [
  /Часткова/,
  /Заохочувати/,
  /Повна обструкція/,
  /Залучити оточуючих/,
]) {
  if (await page.getByRole('option', { name: re }).count()) {
    await page.getByRole('option', { name: re }).click()
    await page.waitForTimeout(200)
  }
}
if (await page.locator('.series-tap__frame').count()) {
  const b = await page.locator('.series-tap__frame').boundingBox()
  for (let i = 0; i < 5; i++) {
    await page.mouse.click(b.x + b.width * 0.52, b.y + b.height * 0.34)
    await page.waitForTimeout(480)
  }
  if (await page.getByRole('button', { name: 'Далі' }).count())
    await page.getByRole('button', { name: 'Далі' }).click()
  if (await page.getByRole('option', { name: /зберігаються/ }).count())
    await page.getByRole('option', { name: /зберігаються/ }).click()
}
await page.waitForTimeout(300)
await shot(page, '05-hands-exam-1366.png')
const examImgs = await page.locator('img').evaluateAll((els) =>
  els.map((e) => (e.getAttribute('src') || '').split('/').pop()),
)
const hasSpoiler = examImgs.some((s) => s && s.includes('choking-rescuer-pose'))

await page.setViewportSize({ width: 768, height: 1024 })
await shot(page, '05-hands-768.png')
await page.setViewportSize({ width: 1920, height: 1080 })
await shot(page, '05-hands-1920.png')

await browser.close()
console.log(
  JSON.stringify(
    { handImgs, examImgs, hasSpoiler, files: fs.readdirSync(out) },
    null,
    2,
  ),
)
