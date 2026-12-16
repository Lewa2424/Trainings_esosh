import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

/**
 * Zip directory contents into outZip (cross-platform, no extra npm deps).
 */
export function zipSync(srcDir, outZip) {
  fs.mkdirSync(path.dirname(outZip), { recursive: true })
  if (fs.existsSync(outZip)) fs.rmSync(outZip, { force: true })

  if (process.platform === 'win32') {
    const ps = `
$ErrorActionPreference = 'Stop'
$src = Join-Path -Path '${srcDir.replace(/'/g, "''")}' -ChildPath '*'
Compress-Archive -Path $src -DestinationPath '${outZip.replace(/'/g, "''")}' -Force
`
    const result = spawnSync(
      'powershell',
      ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', ps],
      { encoding: 'utf8' },
    )
    if (result.status !== 0) {
      throw new Error(result.stderr || result.stdout || 'Compress-Archive failed')
    }
    return
  }

  const result = spawnSync('zip', ['-r', '-q', outZip, '.'], {
    cwd: srcDir,
    encoding: 'utf8',
  })
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || 'zip failed')
  }
}
