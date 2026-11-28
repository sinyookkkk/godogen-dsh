import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

import { apply, loadSkills, splitFrontmatter, withFiles } from '../index.js'

/** Bundle root: this file lives in <root>/test/. */
const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

test('frontmatter: flat values, block scalars and body', () => {
  const source = [
    '---',
    'name: demo',
    'description: |',
    '  one line',
    '  two line',
    'license: MIT',
    '---',
    '',
    '# Body',
    '',
  ].join('\n')
  const { data, body } = splitFrontmatter(source)
  assert.equal(data.name, 'demo')
  assert.equal(data.description, 'one line\ntwo line')
  assert.equal(data.license, 'MIT')
  assert.equal(body.trim(), '# Body')
})

test('frontmatter: a file without frontmatter passes through', () => {
  const { data, body } = splitFrontmatter('# Body\n')
  assert.deepEqual(data, {})
  assert.equal(body, '# Body\n')
})

test('loadSkills: three skills on Windows, two elsewhere', () => {
  const windows = loadSkills('win32').map((skill) => skill.name).sort()
  assert.deepEqual(windows, ['asset-gen', 'engine-guide', 'godogen-windows'])

  const linux = loadSkills('linux').map((skill) => skill.name).sort()
  assert.deepEqual(linux, ['asset-gen', 'engine-guide'])
})

test('loadSkills: every skill has a single-line description and a body', () => {
  for (const skill of loadSkills()) {
    assert.ok(skill.description.length > 40, `${skill.name}: description too short`)
    assert.ok(!skill.description.includes('\n'), `${skill.name}: description spans lines`)
    assert.ok(skill.description.length < 1200, `${skill.name}: description too long for a catalog row`)
    assert.ok(skill.body.trim().length > 200, `${skill.name}: body too short`)
    assert.ok(!skill.body.startsWith('---'), `${skill.name}: frontmatter leaked into the body`)
  }
})

test('upstream sibling files are bundled', () => {
  const required = [
    'engine-guide/setup.md',
    'engine-guide/godot.md',
    'engine-guide/godot-gdscript.md',
    'engine-guide/threejs.md',
    'engine-guide/babylon.md',
    'engine-guide/bevy.md',
    'engine-guide/html.md',
    'asset-gen/api.md',
    'asset-gen/motion.md',
    'asset-gen/scripts/asset_gen.py',
    'asset-gen/scripts/requirements.txt',
  ]
  for (const relative of required) {
    assert.ok(existsSync(join(ROOT, 'skills', relative)), `missing skills/${relative}`)
  }
})

test('withFiles: names the skill directory before the body', () => {
  const content = withFiles('# Body', 'C:\\skills\\demo')
  assert.ok(content.includes('C:\\skills\\demo'))
  assert.ok(content.includes('# Body'))
  assert.ok(content.indexOf('C:\\skills\\demo') < content.indexOf('# Body'))
})

test('apply: registers each skill with its own directory and source', () => {
  const registered = []
  apply({ skills: { register: (skill) => registered.push(skill) } })

  const expected = process.platform === 'win32' ? 3 : 2
  assert.equal(registered.length, expected)

  for (const skill of registered) {
    assert.equal(skill.source, 'godogen')
    assert.deepEqual(skill.invocation, { modelInvocable: true, userInvocable: true })
    assert.ok(skill.content.includes(join(ROOT, 'skills', skill.name)), `${skill.name}: missing directory preamble`)
    assert.ok(skill.content.includes(join('skills', skill.name)))
  }

  const names = registered.map((skill) => skill.name).sort()
  assert.ok(names.includes('engine-guide'))
  assert.ok(names.includes('asset-gen'))
})
