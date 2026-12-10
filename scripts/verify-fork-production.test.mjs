import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { findRepositoryReferences } from './verify-repository-references.ts'

const verifier = fileURLToPath(new URL('./verify-fork-production.mjs', import.meta.url))
const production = '.agents/production'
const instructions = 'Read .agents/production/MASTER-BUILD-GUIDE.md.'

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'dsh-production-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const write = (name, content) => writeFileSync(join(root, name), content)

  mkdirSync(join(root, production), { recursive: true })
  mkdirSync(join(root, '.github'))
  for (const name of ['MASTER-BUILD-GUIDE.md', 'HANDOVER.md', 'DECISION-LOG.md']) {
    write(`${production}/${name}`, '# Production evidence\n')
  }
  write('AGENTS.md', instructions)
  write('.github/copilot-instructions.md', instructions)
  if (process.platform === 'win32') {
    write('CLAUDE.md', 'AGENTS.md')
  } else {
    symlinkSync('AGENTS.md', join(root, 'CLAUDE.md'))
  }

  const first = {
    id: 'DSH-001',
    title: 'Architecture audit',
    dependencies: [],
    acceptance: 'Map the existing services.',
    status: 'unverified',
    owner: null,
    evidence: [],
    tests: [],
    blockers: [],
    pr: null,
    nextAction: 'Inspect the services.',
  }
  const second = {
    ...first, id: 'DSH-002', title: 'Windows baseline', dependencies: ['DSH-001'],
  }
  const tracker = { schemaVersion: 1, baseline: 'a'.repeat(40), tasks: [first, second] }
  return {
    first,
    second,
    tracker,
    write,
    restoreClaudeAsBroken() {
      rmSync(join(root, 'CLAUDE.md'))
      if (process.platform === 'win32') {
        write('CLAUDE.md', instructions)
      } else {
        symlinkSync('wrong.md', join(root, 'CLAUDE.md'))
      }
    },
    run(summary = tracker.tasks.map(task =>
      `| ${task.id} | ${task.title} | ${task.dependencies.join(', ') || 'None'} | ${task.status} |`,
    ).join('\r\n')) {
      write(`${production}/tracker.json`, JSON.stringify(tracker))
      write(`${production}/IMPLEMENTATION-TRACKER.md`, summary)
      const result = spawnSync(process.execPath, [verifier], { cwd: root, encoding: 'utf8' })
      assert.ifError(result.error)
      assert.equal(result.signal, null)
      return result
    },
  }
}

function rejects(result, diagnostic) {
  assert.equal(result.status, 1, result.stdout)
  assert.match(result.stderr, diagnostic)
}

test('accepts synchronized tasks and a valid CLAUDE.md link', (t) => {
  const result = fixture(t).run()
  assert.equal(result.status, 0, result.stderr)
})

test('repository reference policy permits only the tracker baseline field to pin a commit', () => {
  const hash = 'a'.repeat(40)
  const commits = new Set([hash])
  const baseline = `  "baseline": "${hash}",`
  const tracker = '.agents/production/tracker.json'
  assert.deepEqual(findRepositoryReferences(tracker, baseline, commits), [])
  assert.deepEqual(findRepositoryReferences(tracker, `    "baseline": "${hash}",`, commits), [
    { file: tracker, line: 1, kind: 'commit-hash' },
  ])
  assert.deepEqual(findRepositoryReferences(tracker, `${baseline}\n  "evidence": "${hash}"`, commits), [
    { file: tracker, line: 2, kind: 'commit-hash' },
  ])
  assert.deepEqual(findRepositoryReferences('other.json', baseline, commits), [
    { file: 'other.json', line: 1, kind: 'commit-hash' },
  ])
})

test('rejects a CLAUDE.md target other than AGENTS.md', (t) => {
  const files = fixture(t)
  files.restoreClaudeAsBroken()
  rejects(files.run(), /CLAUDE\.md must link to AGENTS\.md/)
})

test('rejects an empty tracker', (t) => {
  const files = fixture(t)
  files.tracker.tasks = []
  rejects(files.run(), /at least one task/)
})

test('rejects duplicate task IDs', (t) => {
  const files = fixture(t)
  files.second.id = files.first.id
  rejects(files.run(), /duplicate task ID: DSH-001/)
})

test('rejects duplicate dependencies', (t) => {
  const files = fixture(t)
  files.second.dependencies.push(files.first.id)
  rejects(files.run(), /DSH-002: duplicate dependencies/)
})

test('rejects a missing dependency', (t) => {
  const files = fixture(t)
  files.second.dependencies = ['DSH-003']
  rejects(files.run(), /DSH-002: missing dependency DSH-003/)
})

test('rejects a dependency cycle', (t) => {
  const files = fixture(t)
  files.first.dependencies = [files.second.id]
  rejects(files.run(), /dependency cycle: DSH-001/)
})

test('rejects tracker summary title, dependency, and status drift', async (t) => {
  const rows = [
    '| DSH-002 | Other title | DSH-001 | unverified |',
    '| DSH-002 | Windows baseline | None | unverified |',
    '| DSH-002 | Windows baseline | DSH-001 | ready |',
  ]
  for (const row of rows) {
    await t.test(row, (t) => {
      const files = fixture(t)
      rejects(files.run(`| DSH-001 | Architecture audit | None | unverified |\n${row}`),
        /tracker summary mismatch: DSH-002/)
    })
  }
})

test('rejects extra or repeated summary rows', (t) => {
  const files = fixture(t)
  const row = '| DSH-001 | Architecture audit | None | unverified |'
  rejects(files.run(`${row}\n| DSH-002 | Windows baseline | DSH-001 | unverified |\n${row}`),
    /duplicate tracker summary row: DSH-001/)
})

test('requires a blocker description for a blocked task', (t) => {
  const files = fixture(t)
  files.second.status = 'blocked'
  files.second.blockers = [' ']
  rejects(files.run(), /DSH-002: blockers must be an array of non-empty strings/)
})

test('requires review and test evidence for accepted tasks', (t) => {
  const files = fixture(t)
  Object.assign(files.first, { status: 'accepted', owner: 'implementer', pr: 'PR #1' })
  rejects(files.run(), /DSH-001: accepted task requires reviewer, evidence and tests/)
})

test('rejects acceptance by the task owner', (t) => {
  const files = fixture(t)
  Object.assign(files.first, {
    status: 'accepted', owner: 'implementer', reviewer: ' Implementer ',
    pr: 'PR #1', evidence: ['Source audit'], tests: ['Focused tests passed'],
  })
  rejects(files.run(), /DSH-001: accepted task requires a reviewer distinct from its owner/)
})

test('requires accepted dependencies for an accepted task', (t) => {
  const files = fixture(t)
  Object.assign(files.second, {
    status: 'accepted', owner: 'implementer', reviewer: 'reviewer',
    pr: 'PR #1', evidence: ['Source audit'], tests: ['Focused tests passed'],
  })
  rejects(files.run(), /DSH-002: dependency DSH-001 must be accepted/)
  Object.assign(files.first, {
    status: 'accepted', owner: 'implementer', reviewer: 'reviewer',
    pr: 'PR #1', evidence: ['Source audit'], tests: ['Focused tests passed'],
  })
  const result = files.run()
  assert.equal(result.status, 0, result.stderr)
})
