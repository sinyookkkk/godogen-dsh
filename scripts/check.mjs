#!/usr/bin/env node
/**
 * Repository checks: manifest sanity and the upstream copy's SHA-256 block.
 *
 *   node scripts/check.mjs           # verify, exit 1 on mismatch
 *   node scripts/check.mjs --update  # rewrite the hash block in UPSTREAM.md
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const UPSTREAM = join(ROOT, 'UPSTREAM.md')
const update = process.argv.includes('--update')
const failures = []

/** Fail with one line and keep going. */
function check(condition, message) {
  if (!condition) failures.push(message)
}

// ---------------------------------------------------------------- manifests
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
check(pkg.name === 'godogen-dsh', 'package.json: unexpected name')
check(pkg.dsh?.bundle?.patch === './cordis.patch.yml', 'package.json: dsh.bundle.patch not declared')
check(existsSync(join(ROOT, 'cordis.patch.yml')), 'cordis.patch.yml is missing')
check(typeof pkg.engines?.dsh === 'string', 'package.json: engines.dsh is missing')

for (const locale of readdirSync(join(ROOT, 'locale'))) {
  const file = join(ROOT, 'locale', locale)
  const json = JSON.parse(readFileSync(file, 'utf8'))
  check(typeof json.meta?.title === 'string' && json.meta.title !== '', `${locale}: meta.title is missing`)
  check(typeof json.meta?.description === 'string', `${locale}: meta.description is missing`)
  if (json.meta?.detail) {
    check(existsSync(join(ROOT, json.meta.detail)), `${locale}: meta.detail does not exist`)
  }
}
check(existsSync(join(ROOT, 'icon.svg')), 'icon.svg is missing')

// ------------------------------------------------------------ copied trees
/** Every file under skills/, relative to ROOT, sorted. */
function skillFiles(dir = join(ROOT, 'skills'), out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) skillFiles(full, out)
    else if (entry.name === 'SKILL.md' && relative(join(ROOT, 'skills'), full).split(/[\\/]/)[0] === 'godogen-windows') continue
    else out.push(relative(ROOT, full).split('\\').join('/'))
  }
  return out.sort()
}

const copied = skillFiles()
check(copied.length > 0, 'skills/: nothing found')
check(
  copied.every((file) => file.startsWith('skills/engine-guide/') || file.startsWith('skills/asset-gen/')),
  'skills/: unexpected file outside the two upstream trees',
)

// -------------------------------------------------------------- hash block
const BEGIN = '<!-- hashes:begin -->'
const END = '<!-- hashes:end -->'
const text = readFileSync(UPSTREAM, 'utf8')
const begin = text.indexOf(BEGIN)
const end = text.indexOf(END)
check(begin !== -1 && end > begin, 'UPSTREAM.md: the hash markers are missing')
const block = begin !== -1 && end > begin ? text.slice(begin + BEGIN.length, end) : ''
const fenced = /```\n([\s\S]*?)```/.exec(block)
if (!update) check(block !== '' && fenced !== null, 'UPSTREAM.md: the hash markers hold no fenced block')
const rows = (fenced ? fenced[1] : '')
  .split('\n')
  .filter((line) => line.trim() !== '')
  .map((line) => {
    const match = /^(\S+)\s{2}(.+)$/.exec(line)
    return match ? { hash: match[1], path: match[2] } : null
  })
  .filter(Boolean)

const actual = new Map(
  copied.map((file) => [file, createHash('sha256').update(readFileSync(join(ROOT, file))).digest('hex')]),
)

const rendered = copied.map((file) => `${actual.get(file)}  ${file}`).join('\n')

if (update) {
  const next =
    begin !== -1 && end > begin
      ? `${text.slice(0, begin + BEGIN.length)}\n\`\`\`\n${rendered}\n\`\`\`\n${text.slice(end)}`
      : null
  check(next !== null, 'UPSTREAM.md: no hash markers to update')
  if (next !== null) writeFileSync(UPSTREAM, next)
  else failures.push('UPSTREAM.md: add the hash markers first')
} else {
  check(rows.length === copied.length, `UPSTREAM.md: ${rows.length} hashes for ${copied.length} files`)
  for (const row of rows) {
    check(actual.has(row.path), `UPSTREAM.md: unknown path ${row.path}`)
    if (actual.has(row.path)) {
      check(actual.get(row.path) === row.hash, `UPSTREAM.md: ${row.path} changed since the pin`)
    }
  }
}

if (failures.length > 0) {
  for (const failure of failures) console.error(`FAIL ${failure}`)
  process.exit(1)
}
console.log(update ? `updated ${copied.length} hashes` : `ok: ${copied.length} upstream files match the pin`)
