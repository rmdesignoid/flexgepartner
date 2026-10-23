import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

function load(path, dependencies = {}) {
  const context = createContext({ exports: {}, require: name => dependencies[name] });
  runInContext(ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, context);
  return context.exports;
}
const demo = load('../src/features/planner/demo-events.ts');
const bulk = load('../src/features/lesson-plans/bulk-planning.ts');
const data = load('../src/features/lesson-plans/data.ts');
const { sequences } = load('../src/features/lesson-plans/sequence-data.ts', { './data': data });
const filter = load('../src/features/planner/filter-model.ts');
const { scheduleSequencePlans } = load('../src/features/lesson-plans/sequence-planning.ts', { './bulk-planning': bulk, '../planner/filter-model': filter });
const reference = new Date(2026, 9, 23, 12);
const events = [...demo.createDemoEvents(reference), ...demo.createBulkPlanningTestEvents(reference)];
const classes = events.map(event => ({ ...event, date: event.scheduledDate, version: '1', planId: event.classPlanId }));
const request = item => ({ id: item.id, fingerprint: bulk.classFingerprint(item) });
const routines = sequences.find(item => item.title === 'Everyday Routines');

test('script library plan applies to two groups, canceled classes reject it and existing plans can be replaced', () => {
  const plan = data.exampleLessonPlans.find(item => item.title === 'Talking About Sports');
  assert.equal(plan.status, 'Published');
  const selected = ['B1 Group', 'A2 Group'].map(group => classes.find(item => item.groupName === group && item.weekOffset === 1));
  assert.ok(bulk.reviewApplications(classes, plan, selected.map(request)).every(item => item.success));
  const canceled = classes.find(item => item.classStatus === 'Canceled');
  assert.equal(bulk.reviewApplications(classes, plan, [request(canceled)])[0].success, false);
  const planned = classes.find(item => item.status === 'Planned');
  assert.ok(planned.planId);
  assert.equal(bulk.reviewApplications(classes, plan, [request(planned)])[0].success, true);
});

test('real sequence supports independent starts, skipping only LP2 in the second group and five ordered writes', () => {
  assert.equal(routines.plans.length, 3);
  const first = classes.filter(item => item.groupName === 'B1 Group');
  const second = classes.filter(item => item.groupName === 'A2 Group' && item.recurrence.repeats);
  const startA = first.find(item => item.weekOffset === 1);
  const startB = second.filter(item => item.weekOffset === 1)[1];
  const a = scheduleSequencePlans(first, routines.plans, new Set(), startA.id);
  const b = scheduleSequencePlans(second, routines.plans, new Set([routines.plans[1].id]), startB.id);
  assert.equal(a.assignments.length, 3);
  assert.equal(b.assignments.length, 2);
  assert.deepEqual(Array.from(b.assignments, item => item.plan.id), [routines.plans[0].id, routines.plans[2].id]);
  assert.equal(b.rows[2].item.date, '2026-11-03');
  assert.equal(b.rows[0].item.date, '2026-10-29');
  assert.equal(a.missing + b.missing, 0);
  assert.ok(bulk.reviewSequenceApplications(classes, [...a.assignments, ...b.assignments]).every(item => item.success));
});

test('short course applies only the first two actual sequence plans and leaves the third unassigned', () => {
  const short = classes.filter(item => item.groupName === 'A1 Short Course');
  const result = scheduleSequencePlans(short, routines.plans, new Set());
  assert.equal(result.assignments.length, 2);
  assert.equal(result.missing, 1);
  assert.equal(result.rows[2].item, undefined);
  assert.ok(bulk.reviewSequenceApplications(classes, result.assignments).every(item => item.success));
  const applied = short.map((item, index) => ({ ...item, sourceId: routines.plans[index].id, sourceVersion: routines.plans[index].updatedAt }));
  assert.equal(scheduleSequencePlans(applied, routines.plans, new Set()).assignments.length, 0);
});
