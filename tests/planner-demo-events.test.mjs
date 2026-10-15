import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';
const context = createContext({ exports: {} });
runInContext(ts.transpileModule(readFileSync(new URL('../src/features/planner/demo-events.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, context);
const { createDemoEvents } = context.exports;
const events = createDemoEvents(new Date(2026, 9, 15, 12));

test('simulation has 48 unique classes, five recurring series and six standalone sessions', () => {
  assert.equal(events.length, 48);
  assert.equal(new Set(events.map(item => item.id)).size, 48);
  assert.equal(events.filter(item => !item.recurrence.repeats).length, 6);
  assert.equal(new Set(events.filter(item => item.recurrence.repeats).map(item => item.recurrence.seriesId)).size, 5);
});
test('occurrences agree with weekly recurrence metadata and have no teacher or participant clashes', () => {
  for (const event of events) {
    assert.equal(new Date(`${event.scheduledDate}T12:00:00`).getDay(), event.day);
    if (event.recurrence.repeats) {
      assert.ok(event.recurrence.repeatDays.includes(`W-${event.day}`));
      assert.ok(event.scheduledDate <= event.recurrence.endDate);
    }
    for (const other of events) {
      if (event.id === other.id || event.scheduledDate !== other.scheduledDate) continue;
      const overlap = event.startMinutes < other.startMinutes + other.duration && other.startMinutes < event.startMinutes + event.duration;
      const shared = event.teacherNames.some(name => other.teacherNames.includes(name)) || (event.studentName && event.studentName === other.studentName) || (event.groupName && event.groupName === other.groupName);
      assert.ok(!(overlap && shared), `${event.id} conflicts with ${other.id}`);
    }
  }
});
test('simulation spans past and upcoming weeks and remains stable for the reference week', () => {
  assert.ok(events.some(item => item.weekOffset < 0 && item.status === 'Taught'));
  assert.ok(events.some(item => item.weekOffset === 4 && item.status === 'To Plan'));
  assert.equal(JSON.stringify(events), JSON.stringify(createDemoEvents(new Date(2026, 9, 16, 12))));
  assert.ok(createDemoEvents(new Date(2027, 0, 1)).every(item => !Number.isNaN(Date.parse(item.scheduledDate))));
});
