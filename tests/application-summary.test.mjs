import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';
import { createRequire } from 'node:module';
import ts from 'typescript';
const context = createContext({ exports: {} });
runInContext(ts.transpileModule(readFileSync(new URL('../src/features/lesson-plans/application-summary.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, context);
const { confirmedClassSummaries } = context.exports;

test('summary includes only confirmed submitted pairings, orders same-day classes and captures immutable display values', () => {
  const classes = [{ id: 'late', title: 'Same group', date: '2026-11-07', startMinutes: 720, duration: 60 }, { id: 'early', title: 'Same group', date: '2026-11-07', startMinutes: 600, duration: 45 }, { id: 'failed', date: '2026-11-08' }, { id: 'extra', date: '2026-11-09' }];
  const assignments = ['late', 'early', 'failed'].map(id => ({ request: { id }, plan: { title: `Plan for ${id}` } }));
  const results = ['late', 'early', 'failed', 'extra'].map(id => ({ id, success: id !== 'failed' }));
  const rows = confirmedClassSummaries(classes, assignments, results);
  assert.deepEqual(Array.from(rows, row => [row.id, row.planTitle, row.duration]), [['early', 'Plan for early', 45], ['late', 'Plan for late', 60]]);
  classes[1].title = 'Changed group'; assignments[1].plan.title = 'Changed plan';
  assert.equal(rows[0].title, 'Same group');
  assert.equal(rows[0].planTitle, 'Plan for early');
  assert.equal(confirmedClassSummaries(classes, assignments, results.map(row => ({ ...row, success: false }))).length, 0);
});

test('summary captures lesson thumbnail, objective, grammar and resource count without retaining mutable arrays', () => {
  const plan = { title: 'Choosing a Destination', thumbnail: 'lesson-trip.png', goal: 'Compare destinations', grammars: ['Comparatives'], resources: ['Map', 'Worksheet'] };
  const [row] = confirmedClassSummaries([{ id: 'class-1', title: 'Short course', date: '2026-11-07', startMinutes: 600, duration: 60 }], [{ request: { id: 'class-1' }, plan }], [{ id: 'class-1', success: true }]);
  plan.grammars.push('Changed'); plan.resources.push('Changed'); plan.goal = 'Changed';
  assert.equal(row.thumbnail, 'lesson-trip.png');
  assert.equal(row.goal, 'Compare destinations');
  assert.deepEqual(Array.from(row.grammars), ['Comparatives']);
  assert.equal(row.resourceCount, 2);
});

test('review prioritizes class schedule and opens planning in a separate tab', () => {
  const require = createRequire(import.meta.url);
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const deps = {
    './ClassIdentity': { ClassIdentity: () => null },
    'react/jsx-runtime': require('react/jsx-runtime'),
    'lucide-react': { CircleCheck: () => React.createElement('span', null, 'Check'), ExternalLink: () => null, BookCheck: () => null, BookOpenCheck: () => null },
    '@/src/design-system': {
      Spinner: () => React.createElement('span', null, 'Loading'),
      StatusBadge: ({ status }) => React.createElement('span', null, status),
      LinkButton: ({ variant, size, endIcon, ...props }) => React.createElement('a', props),
      Button: ({ variant, size, endIcon, ...props }) => React.createElement('button', props),
    },
  };
  const ui = createContext({ exports: {}, require: name => deps[name] });
  runInContext(ts.transpileModule(readFileSync(new URL('../src/features/lesson-plans/AppliedClassesSummary.tsx', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText, ui);
  const opened = [];
  const groups = [{ id: 'series', title: 'Short course', classes: [1, 2].map(i => ({ id: 'class-' + i, date: '2026-11-07', startMinutes: 600 + i * 60, duration: 60, planTitle: 'Plan ' + i, thumbnail: 'lesson-trip.png', goal: 'Compare destinations', grammars: ['Comparatives'], resourceCount: i })) }];
  groups[0].unassigned = ['Unscheduled lesson'];
  groups.push({ id: 'empty-series', title: 'Series without applied lessons', classes: [], unassigned: ['Another unscheduled lesson'] });
  const tree = ui.exports.AppliedClassesSummary({ groups, onOpenClass: id => opened.push(id) });
  const markup = renderToStaticMarkup(tree);
  const applying = renderToStaticMarkup(ui.exports.AppliedClassesSummary({ groups, applicationProgress: 50 }));
  assert.equal((applying.match(/aria-label="Application complete"/g) ?? []).length, 1);
  assert.equal((applying.match(/aria-label="Applying lesson plan"/g) ?? []).length, 1);
  assert.doesNotMatch(applying, /Open planning/);
  const finished = renderToStaticMarkup(ui.exports.AppliedClassesSummary({ groups, applicationProgress: 100 }));
  assert.equal((finished.match(/aria-label="Application complete"/g) ?? []).length, 2);
  assert.equal((markup.match(/aria-label="Open planning for /g) ?? []).length, 2);
  assert.doesNotMatch(markup, /classes updated|class updated/);
  assert.match(markup, /href="\/\?planningClass=class-1"/);
  assert.equal((markup.match(/target="_blank"/g) ?? []).length, 2);
  assert.match(markup, /rel="noopener noreferrer"/);
  assert.match(markup, /Open planning<\/a>/);
  assert.match(markup, /11:00–12:00/);
  assert.equal((markup.match(/>Planned<\/span>/g) ?? []).length, 2);
  assert.doesNotMatch(markup, /Grammar|Comparatives|\d resources?/);
  assert.doesNotMatch(markup, /Not applied|Unscheduled lesson|Another unscheduled lesson|Series without applied lessons/);
});
