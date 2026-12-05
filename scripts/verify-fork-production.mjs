import fs from 'node:fs';
import assert from 'node:assert/strict';
const root='.agents/production/';
const tasks=JSON.parse(fs.readFileSync(root+'tracker.json','utf8')).tasks;
const ids=new Set(tasks.map(t=>t.id));
assert.equal(ids.size,tasks.length,'duplicate task ID');
const statuses=new Set(['unverified','ready','in_progress','blocked','review','accepted']);
const byId=new Map(tasks.map(t=>[t.id,t]));
const active=new Set(),done=new Set();
function visit(id){assert(!active.has(id),'dependency cycle: '+id);if(done.has(id))return;active.add(id);for(const d of byId.get(id).dependencies){assert(ids.has(d),'missing dependency '+d);visit(d);}active.delete(id);done.add(id);}
for(const t of tasks){
  assert(/^DSH-\d{3}$/.test(t.id));assert(statuses.has(t.status));assert(t.acceptance && t.nextAction);
  visit(t.id);
  if(t.status==='accepted'){assert(t.owner && t.reviewer && t.pr && t.evidence.length && t.tests.length,'accepted task needs evidence: '+t.id);for(const d of t.dependencies)assert.equal(byId.get(d).status,'accepted');}
  if(t.status==='blocked')assert(t.blockers.length,'blocked task needs reason');
  const row=fs.readFileSync(root+'IMPLEMENTATION-TRACKER.md','utf8').split('\n').find(l=>l.startsWith('| '+t.id+' |'));
  assert(row && row.endsWith('| '+t.status+' |'),'tracker summary mismatch: '+t.id);
}
for(const path of ['AGENTS.md','CLAUDE.md','.github/copilot-instructions.md'])assert(fs.readFileSync(path,'utf8').includes('MASTER-BUILD-GUIDE.md'),'missing guide reference: '+path);
for(const path of ['MASTER-BUILD-GUIDE.md','HANDOVER.md','DECISION-LOG.md'])assert(fs.existsSync(root+path));
console.log('Production tracker structural checks passed; this does not verify evidence truth or product behavior.');
