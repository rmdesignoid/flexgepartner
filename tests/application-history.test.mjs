import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

const context = createContext({ exports: {} });
runInContext(ts.transpileModule(readFileSync(new URL('../src/features/lesson-plans/application-history.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, context);
const { applicationBatches, sequenceApplicationCount, applicationHistoryDays, applicationState, reviewDateKeys, reviewPeriodDates, reviewScheduleEvents } = context.exports;
const record = (id, changes = {}) => ({ id, batchId: 'batch-1', eventId: 'class-1', eventVersion: 'v1', appliedAt: '2026-10-30T12:00:00Z', date: '2026-11-01', startMinutes: 600, snapshot: { id: 'plan-v1', title: 'Daily Routines' }, ...changes });

test('sequence counts reflect operations rather than the number of applied lessons or classes', () => {
  const source = { kind: 'sequence', sourceId: 'sports', title: 'Sports' };
  const records = [record('a', { source }), record('b', { source, eventId: 'class-2' }), record('c', { source, batchId: 'batch-2' }), record('d', { source: { kind: 'plan', sourceId: 'sports' } }), record('e', { source: { kind: 'sequence', sourceId: 'travel' }, batchId: 'batch-3' }), record('legacy', { batchId: undefined, source })];
  assert.equal(sequenceApplicationCount(records, 'sports'), 3);
  assert.equal(sequenceApplicationCount(records, 'travel'), 1);
  assert.equal(sequenceApplicationCount(records, 'missing'), 0);
});

test('history groups sequence operations, keeps partial application details, and sorts newest first', () => {
  const records = [record('a'), record('b', { eventId: 'class-2', date: '2026-11-08' }), record('c', { batchId: 'batch-2', appliedAt: '2026-10-30T13:00:00Z', source: { title: 'Everyday Routines', unassigned: ['A2: Preferences'] } })];
  const batches = applicationBatches(records);
  assert.equal(batches.length, 2);
  assert.equal(batches[0].title, 'Everyday Routines');
  assert.equal(batches[0].unassigned[0], 'A2: Preferences');
  assert.equal(batches[1].records.length, 2);
  assert.equal(records[0].id, 'a');
});

test('legacy entries without batch or source remain independent and readable', () => {
  const batches = applicationBatches([record('a', { batchId: undefined }), record('b', { batchId: undefined })]);
  assert.equal(batches.length, 2);
  assert.equal(batches[0].title, 'Daily Routines');
});

test('timeline groups by application day in Sao Paulo and keeps every class in its batch', () => {
  const records = [record('a', { batchId: 'old', appliedAt: '2026-10-29T12:00:00Z' }), record('b', { batchId: 'new', appliedAt: '2026-10-31T01:30:00Z', date: '2026-11-20' }), record('c', { batchId: 'new', appliedAt: '2026-10-31T01:30:00Z', date: '2026-12-20' })];
  const days = applicationHistoryDays(records);
  assert.deepEqual(Array.from(days, day => day.date), ['2026-10-30', '2026-10-29']);
  assert.equal(days[0].batches[0].records.length, 2);
});

test('origin tabs filter explicit metadata and retain unclassified earlier records in All', () => {
  const records = [record('a', { batchId: 'library', source: { kind: 'plan' } }), record('b', { batchId: 'sequence', source: { kind: 'sequence' } }), record('c', { batchId: 'earlier' })];
  assert.equal(applicationHistoryDays(records)[0].batches.length, 3);
  assert.equal(applicationHistoryDays(records, 'plan')[0].batches[0].id, 'library');
  assert.equal(applicationHistoryDays(records, 'sequence')[0].batches[0].id, 'sequence');
  assert.equal(applicationHistoryDays([records[2]], 'sequence').length, 0);
});

test('reapplying the same version still makes the earlier application historical', () => {
  const previous = record('old');
  const current = record('new', { batchId: 'batch-2' });
  const classes = [{ id: 'class-1', version: 'v1', planId: 'plan-v1' }];
  assert.equal(applicationState(previous, classes, [previous, current]), 'Previous application');
  assert.equal(applicationState(current, classes, [previous, current]), 'Current planning');
  assert.equal(applicationState(current, [{ ...classes[0], version: 'v2' }], [previous, current]), 'Previous application');
  assert.equal(applicationState(current, [], [previous, current]), 'Class unavailable');
});

test('review dates include hidden weekends and later weeks in chronological order', () => {
  const dates = reviewDateKeys([{ date: '2026-11-08' }, { date: '2026-10-31' }, { date: '2026-11-08' }, { date: '2026-11-01' }], item => item.date);
  assert.equal(JSON.stringify(dates), JSON.stringify(['2026-10-31', '2026-11-01', '2026-11-08']));
});

test('review always includes all classes in the complete weeks covered by the application', () => {
  const events = [{ id: 1, date: '2026-10-31' }, { id: '2', date: '2026-11-08' }, { id: 3, date: '2026-11-04' }, { id: 4, date: '2026-11-09' }, { id: 5, date: '2026-10-30' }, { id: 6, date: '2026-11-15' }];
  const period = reviewPeriodDates(events.filter(event => [1, '2'].includes(event.id)), event => event.date);
  assert.deepEqual(Array.from(period), ['2026-10-25', '2026-11-14']);
  const all = reviewScheduleEvents(events, period, event => event.date);
  assert.deepEqual(Array.from(all, event => event.id), [1, '2', 3, 4, 5]);
  assert.equal(reviewScheduleEvents(events, [], event => event.date).length, 0);
  assert.equal(events.length, 6);
});

test('a Saturday update keeps the preceding weekdays visible and periods cross the year correctly', () => {
  const period = reviewPeriodDates([{ date: '2027-01-02' }], event => event.date);
  assert.deepEqual(Array.from(period), ['2026-12-27', '2027-01-02']);
  assert.equal(reviewScheduleEvents([{ date: '2026-12-28' }], period, event => event.date).length, 1);
  assert.deepEqual(Array.from(reviewPeriodDates([], event => event.date)), []);
});
