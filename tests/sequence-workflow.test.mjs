import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';
const require = createRequire(import.meta.url);
const compile = path => ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
function load(path, dependencies = {}) {
  const context = createContext({ exports: {}, require: name => name in dependencies ? dependencies[name] : name.endsWith('.css') ? {} : require(name) });
  runInContext(compile(path), context);
  return context.exports;
}
const bulk = load('../src/features/lesson-plans/bulk-planning.ts');
const filter = load('../src/features/planner/filter-model.ts');
const sequenceModel = load('../src/features/lesson-plans/sequence-planning.ts', { './bulk-planning': bulk, '../planner/filter-model': filter });
const emptyFilters = { group: [], teacher: [], student: [], classStatus: [], planningStatus: [] };
const plans = [1, 2].map(i => ({ id: `plan-${i}`, title: `Plan ${i}`, status: 'Published', updatedAt: '2026-10-20', levels: [], grammars: [], tags: [] }));
const sequence = { id: 'example', title: 'Example sequence', description: 'Two connected lessons', plans, thumbnails: [], levels: [], lessonCount: 2 };
const classes = ['group-a', 'group-b'].flatMap((seriesId, index) => [0, 1, 2].map(day => ({ id: `${seriesId}-${day}`, title: index ? 'B1 Group' : 'A2 Group', date: `2026-10-${21 + day}`, startMinutes: 600, duration: 60, status: 'To Plan', classStatus: 'Scheduled', version: '1', recurrence: { repeats: true, seriesId } })));
function harness() {
  let cursor = 0;
  const values = [], applied = [];
  const react = { ...require('react'), useId: () => 'class-selection-help', useState(initial) { const index = cursor++; if (!(index in values)) values[index] = typeof initial === 'function' ? initial() : initial; return [values[index], next => { values[index] = typeof next === 'function' ? next(values[index]) : next; }]; }, useRef(initial) { const index = cursor++; return values[index] ?? (values[index] = { current: initial }); }, useEffect() { cursor++; } };
  const ds = Object.fromEntries(['Accordion', 'Badge', 'Button', 'Card', 'Checkbox', 'DateRangePicker', 'Dialog', 'EmptyState', 'IconButton', 'Input', 'Popover', 'Stepper', 'Switch'].map(name => [name, name]));
  const component = load('../src/features/lesson-plans/SequencePlanningDialog.tsx', {
    react, '@/src/design-system': ds,
    './SequenceThumbnail': { SequenceThumbnail: 'SequenceThumbnail' },
    './sequence-planning': sequenceModel, './bulk-planning': { ...bulk, planningClock: () => ({ date: '2026-10-20', minutes: 600 }) },
    '../planner/status': { PlannerClassStatuses: 'PlannerClassStatuses' },
    '../planner/CalendarFilterPopover': { CalendarFilterPopover: 'CalendarFilterPopover', emptyCalendarFilters: emptyFilters },
    '../planner/filter-model': filter, './PlanningApplicationFeedback': { PlanningApplicationFeedback: 'Feedback' },
    './useSimulatedApplication': { useSimulatedApplication: () => ({ isApplying: false, progress: 0, isRunning: () => false, start: callback => callback() }) },
  }).SequencePlanningDialog;
  const render = () => { cursor = 0; return component({ sequence, classes, trigger: null, onApplySequence: assignments => { applied.push(assignments); return bulk.reviewSequenceApplications(classes, assignments); } }); };
  return { render, applied };
}
function nodes(node, predicate, output = []) {
  if (Array.isArray(node)) { node.forEach(child => nodes(child, predicate, output)); return output; }
  if (!node || typeof node !== 'object') return output;
  if (predicate(node)) output.push(node);
  nodes(node.props?.children, predicate, output);
  if (node.props?.footer) nodes(node.props.footer, predicate, output);
  return output;
}
const controls = (tree, type) => nodes(tree, node => node.type === type);
const button = (tree, label) => controls(tree, 'Button').find(node => node.props.children === label);

test('recurrence selection precedes distribution, Back preserves skips, and only selected groups apply', () => {
  const { render, applied } = harness();
  let tree = render(); tree.props.onOpenChange(true); tree = render();
  assert.equal(controls(tree, 'Stepper')[0].props.value, 'select');
  assert.equal(button(tree, 'Cancel'), undefined);
  assert.equal(button(tree, 'Continue').props.disabled, true);
  assert.equal(controls(tree, 'Checkbox').length, 2);
  assert.equal(controls(tree, 'Accordion').length, 0);
  controls(tree, 'Checkbox')[0].props.onCheckedChange(true); tree = render();
  assert.equal(button(tree, 'Continue').props.disabled, false);
  assert.equal(applied.length, 0);
  button(tree, 'Continue').props.onClick(); tree = render();
  assert.equal(controls(tree, 'Stepper')[0].props.value, 'distribute');
  assert.equal(button(tree, 'Cancel'), undefined);
  assert.equal(controls(tree, 'Checkbox').length, 0);
  assert.equal(controls(tree, 'CalendarFilterPopover').length, 0);
  const group = controls(tree, 'Accordion')[0].props.items[0];
  assert.equal(controls(tree, 'Accordion')[0].props.items.length, 1);
  assert.equal(group.actions, undefined);
  const row = nodes(group.content, node => node.props?.row)[0];
  const rowTree = row.type(row.props);
  const include = controls(rowTree, 'Checkbox')[0];
  assert.equal(include.props.checked, true);
  assert.match(include.props['aria-label'], /Include class on/);
  assert.equal(controls(rowTree, 'Switch').length, 0);
  include.props.onCheckedChange(false); tree = render();
  const skippedRow = nodes(controls(tree, 'Accordion')[0].props.items[0].content, node => node.props?.row)[0];
  assert.equal(controls(skippedRow.type(skippedRow.props), 'Checkbox')[0].props.checked, false);
  button(tree, 'Back').props.onClick(); tree = render();
  assert.equal(controls(tree, 'Checkbox')[0].props.checked, true);
  button(tree, 'Continue').props.onClick(); tree = render();
  const apply = controls(tree, 'Button').find(node => Array.isArray(node.props.children) && node.props.children[0] === 'Apply sequence');
  assert.equal(apply.props.disabled, false); apply.props.onClick();
  assert.equal(applied.length, 1);
  assert.deepEqual(Array.from(applied[0], entry => entry.request.id), ['group-a-1', 'group-a-2']);
});
