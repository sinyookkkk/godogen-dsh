/**
 * godogen-dsh — Godogen skills for DeepSeek Harness.
 *
 * Registers three skills on the host plane:
 *
 *   1. `engine-guide` — engine choice, project sketch, headless capture.
 *   2. `asset-gen`    — images, 3D, audio generation (local or paid APIs).
 *   3. `godogen-windows` — the PowerShell equivalents of the POSIX setup
 *      commands the two upstream skills assume; loaded only on Windows.
 *
 * Each registration carries the skill's own directory in a short preamble,
 * because both guides refer to sibling files (`godot.md`, `api.md`,
 * `scripts/*.py`) by relative path and the model must know where those live.
 *
 * The `skills/engine-guide` and `skills/asset-gen` trees are copied verbatim
 * from htdt/godogen; see UPSTREAM.md. Do not edit them in place.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Plugin identity shown in loader diagnostics. */
export const name = 'godogen-dsh'
/** The skill registry must exist before this plugin activates. */
export const inject = ['skills']

const ROOT = dirname(fileURLToPath(import.meta.url))
const SKILLS_ROOT = join(ROOT, 'skills')
const SOURCE = 'godogen'

/** Skills that only make sense on one platform. */
const PLATFORM_ONLY = { 'godogen-windows': 'win32' }

/** Split YAML frontmatter from a skill file's body. */
export function splitFrontmatter(text) {
  if (!text.startsWith('---')) return { data: {}, body: text }
  const end = text.indexOf('\n---', 3)
  if (end === -1) return { data: {}, body: text }
  const lines = text.slice(3, end).split(/\r?\n/)
  const data = {}
  for (let i = 0; i < lines.length; i += 1) {
    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(lines[i])
    if (match === null) continue
    const key = match[1]
    const inline = match[2].trim()
    if (inline !== '' && !/^[|>][-+]?$/.test(inline)) {
      data[key] = inline.replace(/^["']|["']$/g, '')
      continue
    }
    // Block scalar: gather the indented lines that follow, dropping the
    // common indent, then fold per the declared style.
    const block = []
    while (i + 1 < lines.length && (lines[i + 1].trim() === '' || /^[ \t]/.test(lines[i + 1]))) {
      i += 1
      block.push(lines[i])
    }
    while (block.length > 0 && block[block.length - 1].trim() === '') block.pop()
    const indent = Math.min(
      ...block.filter((line) => line.trim() !== '').map((line) => /^[ \t]*/.exec(line)[0].length),
    )
    const dedented = block.map((line) => line.slice(Number.isFinite(indent) ? indent : 0))
    data[key] = (inline.startsWith('>') ? dedented.join(' ') : dedented.join('\n')).trim()
  }
  return { data, body: text.slice(end + 4).replace(/^\s*\n/, '') }
}

/** Collapse a multi-line description into one catalog line. */
function oneLine(text) {
  return text.replace(/\s+/g, ' ').trim()
}

/** Read the bundled skills for one platform. */
export function loadSkills(platform = process.platform) {
  const skills = []
  for (const entry of readdirSync(SKILLS_ROOT, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const required = PLATFORM_ONLY[entry.name]
    if (required !== undefined && required !== platform) continue
    const dir = join(SKILLS_ROOT, entry.name)
    const { data, body } = splitFrontmatter(readFileSync(join(dir, 'SKILL.md'), 'utf8'))
    const skillName = (data.name ?? entry.name).trim()
    const description = oneLine(data.description ?? '')
    if (skillName === '') throw new Error(`godogen-dsh: skill "${entry.name}" has no name`)
    if (description === '') throw new Error(`godogen-dsh: skill "${entry.name}" has no description`)
    if (body.trim() === '') throw new Error(`godogen-dsh: skill "${entry.name}" is empty`)
    if (statSync(dir).isDirectory() === false) throw new Error(`godogen-dsh: ${dir} is not a directory`)
    skills.push({ name: skillName, description, body, dir })
  }
  return skills
}

/** Prefix a skill body with the directory its sibling files live in. */
export function withFiles(body, dir) {
  return [
    `> This skill's files live in \`${dir}\`.`,
    '> Read every file this skill names from that directory, and run bundled scripts by their full path.',
    '',
    body,
  ].join('\n')
}

/** Register the bundled skills on the host plane. */
export function apply(ctx) {
  for (const skill of loadSkills()) {
    ctx.skills.register({
      name: skill.name,
      description: skill.description,
      content: withFiles(skill.body, skill.dir),
      source: SOURCE,
      invocation: { modelInvocable: true, userInvocable: true },
    })
  }
}
