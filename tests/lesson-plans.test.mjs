import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

const context = createContext({ exports: {} });
runInContext(ts.transpileModule(readFileSync(new URL('../src/features/lesson-plans/data.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, context);
const { exampleLessonPlans: catalog, visibleLessonPlans } = context.exports;
const plans = catalog.slice(0, 3);
const empty = { query: '', level: '', grammar: '', tag: '' };
const ids = result => Array.from(result, plan => plan.id);

test('open demo previews fill missing example content and preserve explicit edits', () => {
  const bulkContext = createContext({ exports: {} });
  const compile = path => ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  runInContext(compile('../src/features/lesson-plans/bulk-planning.ts'), bulkContext);
  const previewContext = createContext({ exports: {}, require: name => {
    if (name === './data') return context.exports;
    if (name === './bulk-planning') return bulkContext.exports;
    throw new Error(`Unexpected dependency ${name}`);
  } });
  runInContext(compile('../src/features/lesson-plans/preview-content.ts'), previewContext);
  const preview = previewContext.exports.lessonPlanPreviewContent;
  const { classSummary, whiteboardThumbnail, resourceNotes, procedureSteps, ...legacy } = catalog[0];
  assert.equal(preview(legacy).classSummary, classSummary);
  assert.equal(preview(legacy).whiteboardThumbnail, whiteboardThumbnail);
  assert.equal(preview(legacy).procedureSteps.length, 4);
  assert.equal(preview(legacy).resourceNotes['Sports vocabulary cards'], resourceNotes['Sports vocabulary cards']);
  assert.equal(preview({ ...legacy, classSummary: 'Edited summary' }).classSummary, 'Edited summary');
  assert.equal(preview({ ...legacy, classSummary: '' }).classSummary, '');
  assert.equal(preview({ ...legacy, updatedAt: 'different-version' }).classSummary, undefined);
  assert.equal(procedureSteps.reduce((total, step) => total + parseInt(step.duration), 0), 40);
});

test('expanded catalog has complete, distinct examples with existing covers', () => {
  assert.equal(catalog.length, 24);
  assert.equal(new Set(ids(catalog)).size, catalog.length);
  for (const plan of catalog) {
    assert.ok(plan.goal.length > 25, plan.id);
    assert.ok(plan.resources.length >= 2, plan.id);
    assert.ok(plan.procedures.length > 120, plan.id);
    assert.ok(plan.levels.length && plan.grammars.length && plan.tags.length, plan.id);
    assert.ok(existsSync(new URL(`../public/lesson-plans/${plan.thumbnail}`, import.meta.url)), plan.id);
    assert.ok(plan.classSummary.length > 60, plan.id);
    const board = readFileSync(new URL(`../public/lesson-plans/${plan.whiteboardThumbnail}`, import.meta.url), 'utf8');
    assert.ok(board.includes('<svg'), plan.id);
    assert.ok(board.includes('LANGUAGE FOCUS') && board.includes('YOUR TURN'), plan.id);
  }
});

test('sequences use published catalog content and derive their filter metadata', () => {
  const sequenceContext = createContext({ exports: {}, require: name => {
    assert.equal(name, './data');
    return context.exports;
  } });
  runInContext(ts.transpileModule(readFileSync(new URL('../src/features/lesson-plans/sequence-data.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, sequenceContext);
  const { sequences } = sequenceContext.exports;
  assert.equal(sequences.length, 7);
  assert.equal(new Set(ids(sequences)).size, sequences.length);
  for (const sequence of sequences) {
    assert.equal(sequence.lessonCount, sequence.plans.length);
    assert.equal(new Set(sequence.thumbnails).size, sequence.thumbnails.length);
    assert.deepEqual(Array.from(sequence.thumbnails), [...new Set(sequence.plans.map(plan => plan.thumbnail))].slice(0, 3));
    for (const plan of sequence.plans) {
      const source = catalog.find(candidate => candidate.id === plan.id);
      assert.ok(source, plan.id);
      assert.equal(source.status, 'Published');
      assert.equal(JSON.stringify(plan), JSON.stringify(source));
    }
    for (const key of ['levels', 'grammars', 'tags']) {
      assert.deepEqual(Array.from(sequence[key]), [...new Set(sequence.plans.flatMap(plan => Array.from(plan[key])))]);
    }
  }
});

test('catalog snapshots retain the resources and procedures of new examples', () => {
  const snapshotContext = createContext({ exports: {} });
  runInContext(ts.transpileModule(readFileSync(new URL('../src/features/lesson-plans/bulk-planning.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, snapshotContext);
  for (const plan of catalog) {
    const snapshot = snapshotContext.exports.snapshotForPlan(plan);
    assert.deepEqual(Array.from(snapshot.resourceTitles), Array.from(plan.resources));
    assert.notEqual(snapshot.resourceTitles, plan.resources);
    assert.equal(snapshot.procedures, plan.procedures);
  }
});

test('name search ignores case and surrounding whitespace', () => {
  assert.deepEqual(ids(visibleLessonPlans(plans, { ...empty, query: '  ZOO ' })), ['zoo']);
  assert.deepEqual(ids(visibleLessonPlans(plans, { ...empty, query: 'unknown' })), []);
  assert.deepEqual(ids(visibleLessonPlans(plans, empty)), ['sports', 'zoo', 'trip']);
});

test('filters combine level, grammar and tag instead of widening results', () => {
  assert.deepEqual(ids(visibleLessonPlans(plans, { ...empty, level: 'B1' })), ['zoo', 'trip']);
  assert.deepEqual(ids(visibleLessonPlans(plans, { ...empty, level: 'B1', grammar: 'Going to', tag: 'Y2' })), ['trip']);
  assert.deepEqual(ids(visibleLessonPlans(plans, { ...empty, level: 'A1', tag: 'Wildlife' })), []);
});

test('sorting works in both directions without changing the source collection', () => {
  assert.deepEqual(ids(visibleLessonPlans(plans, empty, { key: 'title', direction: 'ascending' })), ['zoo', 'trip', 'sports']);
  assert.deepEqual(ids(visibleLessonPlans(plans, empty, { key: 'title', direction: 'descending' })), ['sports', 'trip', 'zoo']);
  assert.equal(visibleLessonPlans(plans, empty, { key: 'status', direction: 'ascending' })[0].status, 'Draft');
  assert.deepEqual(ids(plans), ['sports', 'zoo', 'trip']);
  assert.deepEqual(ids(visibleLessonPlans([], empty)), []);
});
