import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

const context = createContext({ exports: {} });
runInContext(ts.transpileModule(readFileSync(new URL('../src/features/lesson-plans/bulk-planning.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, context);
const { classFingerprint, unavailableReason, reviewApplications, snapshotForPlan, currentPlanLabel, planningClock } = context.exports;
const now = new Date('2026-10-14T12:00:00');
const plan = { id: 'sports', title: 'Sports', goal: 'Talk about sports', levels: ['A1', 'A2'], grammars: ['Can'], tags: [], status: 'Published', updatedAt: '2025-11-17' };
const lesson = { id: 'a', title: 'A1 Group', date: '2026-10-16', startMinutes: 600, duration: 60, status: 'To Plan', classStatus: 'Scheduled', version: '1' };
const request = item => ({ id: item.id, fingerprint: classFingerprint(item) });

test('class search includes the original event name independently of the display name', () => {
  const item = { ...lesson, title: 'Ana Costa', eventName: 'Speaking practice', studentName: 'Ana Costa', groupName: 'A2 Group' };
  for (const query of [' speaking ', 'PRACTICE', 'ana', 'A2 group', '']) assert.equal(context.exports.matchesClassSearch(item, query), true);
  assert.equal(context.exports.matchesClassSearch(item, 'unrelated'), false);
  assert.equal(context.exports.matchesClassSearch(lesson, 'A1'), true);
  assert.equal(context.exports.matchesClassSearch(lesson, 'practice'), false);
});

test('clock retains Sao Paulo date boundaries for the default period', () => {
  assert.equal(planningClock(new Date('2026-10-16T01:00:00Z')).date, '2026-10-15');
  assert.equal(planningClock(new Date('2026-10-16T04:00:00Z')).date, '2026-10-16');
});
test('past, elapsed and taught classes accept plans regardless of level', () => {
  for (const item of [{ ...lesson, date: '2020-10-13' }, { ...lesson, date: '2020-10-13', status: 'Taught', title: 'B1 Group', planId: 'old' }]) {
    assert.equal(unavailableReason(item, plan), '');
    assert.equal(reviewApplications([item], plan, [request(item)])[0].success, true);
  }
});
test('draft plans and unavailable class statuses retain their existing rules', () => {
  assert.equal(unavailableReason(lesson, plan), '');
  for (const item of [{ ...lesson, classStatus: 'Canceled' }, { ...lesson, classStatus: 'Reschedule pending' }]) assert.ok(unavailableReason(item, plan));
  assert.ok(unavailableReason(lesson, { ...plan, status: 'Draft' }));
});
test('invalid class schedules are rejected without restricting historical dates', () => {
  for (const item of [{ ...lesson, date: 'invalid' }, { ...lesson, startMinutes: -1 }]) assert.equal(reviewApplications([item], plan, [request(item)])[0].success, false);
});
test('existing planning can be replaced without additional confirmation', () => {
  const planned = { ...lesson, status: 'Planning', planId: 'existing' };
    assert.equal(reviewApplications([planned], plan, [request(planned)])[0].success, true);
});
test('changes after selection and deleted classes return per-class failures', () => {
  const results = reviewApplications([{ ...lesson, startMinutes: 660 }], plan, [request(lesson), { id: 'deleted', fingerprint: '' }]);
  assert.equal(results.length, 2);
  assert.equal(results.every(result => !result.success), true);
});
test('duplicate requests are deduplicated and the same plan version can overwrite existing planning', () => {
  assert.equal(reviewApplications([lesson], plan, [request(lesson), request(lesson)]).length, 1);
  const applied = { ...lesson, sourceId: plan.id, sourceVersion: plan.updatedAt };
  assert.equal(unavailableReason(applied, plan), '');
  assert.equal(reviewApplications([applied], plan, [request(applied)])[0].success, true);
  assert.equal(reviewApplications([{ ...applied, version: '2' }], plan, [request(applied)])[0].success, false);
  assert.ok(unavailableReason({ ...applied, classStatus: 'Canceled' }, plan));
});
test('snapshots keep independent arrays and source content', () => {
  const snapshot = snapshotForPlan(plan);
  snapshot.grammarTopics.push('Extra topic');
  assert.equal(plan.grammars.length, 1);
  assert.equal(snapshot.sourceVersion, plan.updatedAt);
  assert.ok(snapshot.procedures);
});

test('existing plans identify library applications and personalized planning', () => {
  assert.equal(currentPlanLabel({ ...lesson, sourceId: 'sports', planTitle: 'Sports' }), 'Lesson plan: Sports');
  assert.equal(currentPlanLabel({ ...lesson, planId: 'custom', planTitle: 'Daily routines' }), 'Custom lesson plan: Daily routines');
  assert.equal(currentPlanLabel({ ...lesson, status: 'Planning' }), 'Custom lesson plan');
  assert.equal(currentPlanLabel(lesson), 'No lesson plan assigned');
});
