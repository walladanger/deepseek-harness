import assert from 'node:assert/strict'
import { lstatSync, readFileSync, readlinkSync } from 'node:fs'

const production = '.agents/production'
const guide = `${production}/MASTER-BUILD-GUIDE.md`
const taskId = /^DSH-\d{3}$/
const statuses = new Set(['unverified', 'ready', 'in_progress', 'blocked', 'review', 'accepted'])

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function verifyTasks(tracker) {
  assert(tracker?.schemaVersion === 1, 'tracker.json must use schemaVersion 1')
  assert(typeof tracker.baseline === 'string' && /^[0-9a-f]{40}$/.test(tracker.baseline),
    'tracker.json baseline must be a full Git commit SHA')
  assert(Array.isArray(tracker.tasks) && tracker.tasks.length > 0,
    'tracker.json must contain at least one task')

  const byId = new Map()
  for (const task of tracker.tasks) {
    assert(typeof task?.id === 'string' && taskId.test(task.id), 'task ID must match DSH-NNN')
    const { id, status, dependencies, owner, pr, evidence, tests, blockers, reviewer } = task
    assert(!byId.has(id), `duplicate task ID: ${id}`)
    assert(statuses.has(status), `${id}: invalid task status`)
    for (const field of ['title', 'acceptance', 'nextAction']) {
      assert(hasText(task[field]), `${id}: ${field} must contain text`)
    }
    for (const field of ['owner', 'pr']) {
      assert(task[field] === null || hasText(task[field]), `${id}: ${field} must be null or contain text`)
    }
    for (const field of ['dependencies', 'evidence', 'tests', 'blockers']) {
      const values = task[field]
      assert(Array.isArray(values) && values.every(hasText),
        `${id}: ${field} must be an array of non-empty strings`)
    }
    assert(new Set(dependencies).size === dependencies.length, `${id}: duplicate dependencies`)
    if (status === 'accepted') {
      assert(hasText(owner) && hasText(pr), `${id}: accepted task requires an owner and PR or commit reference`)
      assert(hasText(reviewer) && evidence.length > 0 && tests.length > 0,
        `${id}: accepted task requires reviewer, evidence and tests`)
      assert(owner.trim().toLowerCase() !== reviewer.trim().toLowerCase(),
        `${id}: accepted task requires a reviewer distinct from its owner`)
    }
    if (status === 'blocked') {
      assert(blockers.length > 0, `${id}: blocked task requires a blocker description`)
    }
    byId.set(id, task)
  }

  const visiting = new Set()
  const visited = new Set()
  function visit(task) {
    const { id, dependencies } = task
    assert(!visiting.has(id), `dependency cycle: ${id}`)
    if (visited.has(id)) return
    visiting.add(id)
    for (const dependency of dependencies) {
      const predecessor = byId.get(dependency)
      assert(predecessor, `${id}: missing dependency ${dependency}`)
      visit(predecessor)
      if (task.status === 'accepted') {
        assert(predecessor.status === 'accepted', `${id}: dependency ${dependency} must be accepted`)
      }
    }
    visiting.delete(id)
    visited.add(id)
  }
  for (const task of byId.values()) visit(task)
  return byId
}

function verifySummary(summary, tasks) {
  const rows = new Map()
  for (const line of summary.split(/\r?\n/)) {
    const match = /^\|\s*(DSH-[^|\s]+)\s*\|/.exec(line)
    if (!match) continue
    const id = match[1]
    assert(tasks.has(id), `unknown tracker summary row: ${id}`)
    assert(!rows.has(id), `duplicate tracker summary row: ${id}`)
    rows.set(id, line)
  }
  for (const { id, title, dependencies, status } of tasks.values()) {
    const expected = `| ${id} | ${title} | ${dependencies.join(', ') || 'None'} | ${status} |`
    assert(rows.get(id) === expected, `tracker summary mismatch: ${id}`)
  }
}

function verifyInstructions() {
  const claude = 'CLAUDE.md'
  const entry = lstatSync(claude)
  // Git for Windows can materialize the link as a file containing its target.
  const target = entry.isSymbolicLink() ? readlinkSync(claude)
    : process.platform === 'win32' && entry.isFile() ? readFileSync(claude, 'utf8')
    : undefined
  assert(target === 'AGENTS.md', 'CLAUDE.md must link to AGENTS.md')

  for (const path of ['AGENTS.md', '.github/copilot-instructions.md']) {
    assert(readFileSync(path, 'utf8').includes(guide), `missing guide reference: ${path}`)
  }
  for (const path of [guide, `${production}/HANDOVER.md`, `${production}/DECISION-LOG.md`]) {
    assert(hasText(readFileSync(path, 'utf8')), `production document is empty: ${path}`)
  }
}

const tasks = verifyTasks(JSON.parse(readFileSync(`${production}/tracker.json`, 'utf8')))
verifySummary(readFileSync(`${production}/IMPLEMENTATION-TRACKER.md`, 'utf8'), tasks)
verifyInstructions()
console.log('Production tracker structure and instruction links passed.')
