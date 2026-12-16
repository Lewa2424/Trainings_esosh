#!/usr/bin/env node
/**
 * Reusable packaging for ESOSH trainings.
 *
 * Usage:
 *   node scripts/pack-training.mjs
 *   node scripts/pack-training.mjs --id first-aid --version 1.0.0 --base ./
 *
 * Output:
 *   exports/<id>-v<version>.zip
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { zipSync } from './lib/zip-dir.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const WEB = path.join(ROOT, 'web')

function argValue(flag, fallback) {
  const index = process.argv.indexOf(flag)
  if (index >= 0 && process.argv[index + 1]) return process.argv[index + 1]
  return fallback
}

const trainingId = argValue('--id', 'first-aid')
const version = argValue('--version', '1.0.0')
const base = argValue('--base', './')
const outName = `${trainingId}-v${version}.zip`
const exportsDir = path.join(ROOT, 'exports')
const stagingDir = path.join(exportsDir, `.staging-${trainingId}-v${version}`)
const zipPath = path.join(exportsDir, outName)

function run(command, args, cwd, env = {}) {
  const result = spawnSync(command, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed with code ${result.status}`)
  }
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name)
    const to = path.join(dest, entry.name)
    if (entry.isDirectory()) copyDir(from, to)
    else fs.copyFileSync(from, to)
  }
}

function rimraf(target) {
  fs.rmSync(target, { recursive: true, force: true })
}

const titleById = {
  'first-aid': 'Домедична допомога',
}

console.log(`Packing training "${trainingId}" v${version} (base=${base})…`)

rimraf(stagingDir)
fs.mkdirSync(exportsDir, { recursive: true })

run('npm', ['run', 'build'], WEB, {
  VITE_BASE: base,
  VITE_TRAINING_ID: trainingId,
})

const distDir = path.join(WEB, 'dist')
if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  throw new Error('Build did not produce web/dist/index.html')
}

copyDir(distDir, stagingDir)

const manifest = {
  schemaVersion: '1.0.0',
  trainingId,
  version,
  titleUk: titleById[trainingId] || trainingId,
  builtAt: new Date().toISOString(),
  base,
  progressKey: `esosh.progress.v1.${trainingId}`,
  entry: 'index.html',
  notes: [
    'Static SPA. No server API, auth, payments, or certificates in this package.',
    'Place the unzipped files into a nested directory on ESOSH (or any static host).',
    'Rebuild with a fixed absolute base if the host requires it, e.g. --base /trainings/first-aid/',
  ],
}

fs.writeFileSync(
  path.join(stagingDir, 'manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
  'utf8',
)

const installMd = `# Підключення пакета «${manifest.titleUk}» (v${version})

## Склад

- \`index.html\`, \`assets/\` — production-збірка тренажера
- \`manifest.json\` — метадані пакета (\`trainingId\`, \`base\`, ключ прогресу)

## Розміщення на ESOSH

1. Розпакуйте архів у вкладену директорію сайту, наприклад \`/trainings/first-aid/\`.
2. Відкрийте URL цієї директорії в браузері (має відкритися каталог курсу).
3. Збірка зроблена з \`base=${base}\`, тому відносні шляхи до JS/CSS/асетів працюють у вкладеній папці без зміни коду сайту.

Якщо хост вимагає абсолютний base-path, перезберіть пакет:

\`\`\`bash
node scripts/pack-training.mjs --id ${trainingId} --version ${version} --base /trainings/${trainingId}/
\`\`\`

## Прогрес

Локальний прогрес зберігається в \`localStorage\` під ключем:

\`${manifest.progressKey}\`

Це ізолює дані цього тренінгу від майбутніх курсів на тому ж домені.

## Обмеження пакета

- Без Neon / БД, реєстрації, оплати та сертифікатів.
- Демонстраційна оболочка каталогу входить у пакет для автономної перевірки; у продакшені ESOSH може замінити її власним роутером (див. \`docs/integration-guide.md\` у репозиторії розробки).

## Перевірка після розпакування

\`\`\`bash
npx --yes serve -l 4177 .
\`\`\`

Відкрийте http://127.0.0.1:4177/ і пройдіть каталог → будь-який модуль.
`

fs.writeFileSync(path.join(stagingDir, 'INSTALL.md'), installMd, 'utf8')

rimraf(zipPath)
zipSync(stagingDir, zipPath)
rimraf(stagingDir)

const size = fs.statSync(zipPath).size
console.log(`Created ${zipPath} (${size} bytes)`)
console.log(`progressKey=${manifest.progressKey}`)
