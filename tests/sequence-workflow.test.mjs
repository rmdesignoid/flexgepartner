import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';
const require = createRequire(import.meta.url);
const compile = path => ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
function load(path, dependencies = {}) {
  const context = createContext({ exports: {}, setTimeout, clearTimeout, require: name => name in dependencies ? dependencies[name] : name.endsWith('.css') ? {} : require(name) });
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
function harness(availableClasses = classes) {
  let cursor = 0;
  const values = [], applied = [], opened = [], reviews = [], sources = [];
  const react = { ...require('react'), useId: () => 'class-selection-help', useState(initial) { const index = cursor++; if (!(index in values)) values[index] = typeof initial === 'function' ? initial() : initial; return [values[index], next => { values[index] = typeof next === 'function' ? next(values[index]) : next; }]; }, useRef(initial) { const index = cursor++; return values[index] ?? (values[index] = { current: initial }); }, useEffect() { cursor++; } };
  const ds = Object.fromEntries(['Alert', 'AlertTitle', 'AlertDescription', 'Accordion', 'Badge', 'Button', 'Card', 'Checkbox', 'DateRangePicker', 'Dialog', 'EmptyState', 'FormField', 'Select', 'StatusBadge', 'IconButton', 'Input', 'Popover', 'Stepper', 'Switch'].map(name => [name, name]));
  const component = load('../src/features/lesson-plans/SequencePlanningDialog.tsx', {
    react, '@/src/design-system': ds,
    './SequenceThumbnail': { SequenceThumbnail: 'SequenceThumbnail' },
    './ClassIdentity': { ClassIdentity: 'ClassIdentity' },
    './sequence-planning': sequenceModel, './bulk-planning': { ...bulk, planningClock: () => ({ date: '2026-10-20', minutes: 600 }) },
    './application-summary': load('../src/features/lesson-plans/application-summary.ts'),
    '../planner/status': { PlannerClassStatuses: 'PlannerClassStatuses', planningStatusConfig: { 'To Plan': { Icon: 'BookOpen' }, Planned: { Icon: 'BookOpenCheck' } } },
    '../planner/CalendarFilterPopover': { CalendarFilterPopover: 'CalendarFilterPopover', emptyCalendarFilters: emptyFilters },
    '../planner/filter-model': filter, './PlanningApplicationFeedback': { PlanningApplicationFeedback: 'Feedback' },
    './useSimulatedApplication': { useSimulatedApplication: () => ({ isApplying: false, progress: 0, isRunning: () => false, start: callback => callback() }) },
  }).SequencePlanningDialog;
  const render = () => { cursor = 0; return component({ sequence, classes: availableClasses, trigger: null, onOpenClass: id => opened.push(id), onViewPlanner: (ids, title) => reviews.push({ ids, title }), onApplySequence: (assignments, source) => { sources.push(source); applied.push(assignments); return bulk.reviewSequenceApplications(availableClasses, assignments); } }); };
  return { render, applied, opened, reviews, sources };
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

test('selection separates group and individual classes and hides empty sections after searching', () => {
  const mixed = classes.map(item => item.id.startsWith('group-b') ? { ...item, kind: 'individual', studentName: 'Ana Costa' } : { ...item, kind: 'group' });
  const { render } = harness(mixed);
  let tree = render(); tree.props.onOpenChange(true); tree = render();
  const section = label => nodes(tree, node => node.type === 'section' && node.props['aria-label'] === label)[0];
  assert.equal(controls(section('Group classes'), 'Checkbox').length, 1);
  assert.equal(controls(section('Individual classes'), 'Checkbox').length, 1);
  assert.equal(tree.props.description, undefined);
  controls(tree, 'Input')[0].props.onChange({ target: { value: 'Ana Costa' } });
  tree = render();
  assert.equal(section('Group classes'), undefined);
  assert.equal(controls(section('Individual classes'), 'Checkbox').length, 1);
  assert.equal(controls(tree, 'Checkbox')[0].props['aria-label'], 'Select Ana Costa');
});

test('distribution displays only sequence plans in order and updates dates when start or inclusion changes', () => {
  const available = classes.map(item => ({ ...item, planTitle: 'Existing planning' }));
  const { render } = harness(available);
  let tree = render(); tree.props.onOpenChange(true); tree = render();
  controls(tree, 'Checkbox')[0].props.onCheckedChange(true); tree = render();
  button(tree, 'Continue').props.onClick(); tree = render();
  let group = controls(tree, 'Accordion')[0].props.items[0];
  controls(group.actions, 'Select')[0].props.onChange({ target: { value: 'group-a-1' } }); tree = render();
  group = controls(tree, 'Accordion')[0].props.items[0];
  let rows = nodes(group.content, node => node.props?.row);
  assert.deepEqual(Array.from(rows, node => [node.props.row.plan.id, node.props.row.item?.id]), [['plan-1', 'group-a-1'], ['plan-2', 'group-a-2']]);
  assert.equal(nodes(group.content, node => node.type === 'li').length, 0, 'no standalone calendar class cards');
  assert.doesNotMatch(JSON.stringify(rows[0].type(rows[0].props)), /Replaces:/);
  assert.match(JSON.stringify(rows[0].type(rows[0].props)), /will replace this class’s existing content/);
  assert.equal(controls(rows[0].type(rows[0].props), 'StatusBadge')[0].props.status, 'To Plan');
  controls(rows[0].type(rows[0].props), 'Checkbox')[0].props.onCheckedChange(false); tree = render();
  group = controls(tree, 'Accordion')[0].props.items[0]; rows = nodes(group.content, node => node.props?.row);
  assert.deepEqual(Array.from(rows, node => [node.props.row.plan.id, node.props.row.item?.id ?? null]), [['plan-1', null], ['plan-2', 'group-a-1']]);
  assert.doesNotMatch(JSON.stringify(rows[0].type(rows[0].props)), /Replaces:/);
  assert.doesNotMatch(JSON.stringify(rows[0].type(rows[0].props)), /will replace this class’s existing content/);
});

test('plans without dates are unchecked and disabled, then recover when an earlier plan is excluded', () => {
  const { render, applied } = harness([classes[0]]);
  let tree = render(); tree.props.onOpenChange(true); tree = render();
  controls(tree, 'Checkbox')[0].props.onCheckedChange(true); tree = render();
  button(tree, 'Continue').props.onClick(); tree = render();
  let group = controls(tree, 'Accordion')[0].props.items[0];
  let rows = nodes(group.content, node => node.props?.row);
  const overflow = controls(rows[1].type(rows[1].props), 'Checkbox')[0];
  assert.equal(overflow.props.checked, false);
  assert.equal(overflow.props.disabled, true);
  assert.equal(controls(group.content, 'Alert')[0].props.variant, 'info');
  controls(rows[0].type(rows[0].props), 'Checkbox')[0].props.onCheckedChange(false);
  tree = render(); group = controls(tree, 'Accordion')[0].props.items[0];
  rows = nodes(group.content, node => node.props?.row);
  const recovered = rows.find(node => node.props.row.plan.id === 'plan-2');
  assert.equal(controls(recovered.type(recovered.props), 'Checkbox')[0].props.checked, true);
  assert.equal(controls(recovered.type(recovered.props), 'Checkbox')[0].props.disabled, false);
  controls(tree, 'Button').find(node => Array.isArray(node.props.children) && node.props.children[0] === 'Apply sequence').props.onClick();
  assert.deepEqual(Array.from(applied[0], entry => entry.plan.id), ['plan-2']);
});

test('opening a confirmed lesson closes the sequence dialog and targets that class planning', () => {
  const { render, opened } = harness();
  let tree = render(); tree.props.onOpenChange(true); tree = render();
  controls(tree, 'Checkbox')[0].props.onCheckedChange(true); tree = render();
  button(tree, 'Continue').props.onClick(); tree = render();
  controls(tree, 'Button').find(node => Array.isArray(node.props.children) && node.props.children[0] === 'Apply sequence').props.onClick();
  tree = render(); controls(tree, 'Feedback')[0].props.onOpenClass('group-a-1');
  assert.deepEqual(opened, ['group-a-1']);
  assert.equal(render().props.open, false);
});

test('matching plans can be reapplied without an already-applied warning', () => {
  const existing = classes.map((item, index) => ({ ...item, sourceId: plans[index % 3]?.id, sourceVersion: plans[index % 3]?.updatedAt }));
  const { render, applied } = harness(existing);
  let tree = render(); tree.props.onOpenChange(true); tree = render();
  controls(tree, 'Checkbox')[0].props.onCheckedChange(true); tree = render();
  button(tree, 'Continue').props.onClick(); tree = render();
  const group = controls(tree, 'Accordion')[0].props.items[0];
  assert.equal(controls(group.content, 'Alert').length, 0);
  assert.doesNotMatch(JSON.stringify(tree), /already applied/i);
  const apply = controls(tree, 'Button').find(node => Array.isArray(node.props.children) && node.props.children[0] === 'Apply sequence');
  assert.equal(apply.props.disabled, false);
  apply.props.onClick();
  assert.deepEqual(Array.from(applied[0], entry => [entry.request.id, entry.plan.id]), [['group-a-0', 'plan-1'], ['group-a-1', 'plan-2']]);
  assert.equal(controls(render(), 'Feedback')[0].props.groups[0].classes.length, 2);
  assert.doesNotMatch(JSON.stringify(tree), /No classes to update\./);
  tree.props.onOpenChange(true); tree = render();
  controls(tree, 'Checkbox')[0].props.onCheckedChange(true); tree = render();
  button(tree, 'Continue').props.onClick(); tree = render();
  for (const row of nodes(controls(tree, 'Accordion')[0].props.items[0].content, node => node.props?.row)) controls(row.type(row.props), 'Checkbox')[0].props.onCheckedChange(false);
  tree = render();
  assert.equal(controls(controls(tree, 'Accordion')[0].props.items[0].content, 'AlertTitle')[0].props.children, 'No lesson plans selected');
});

test('dismissing the selection summary keeps the planning dialog and selected recurrences', () => {
  const { render } = harness();
  let tree = render(); tree.props.onOpenChange(true); tree = render();
  controls(tree, 'Checkbox')[0].props.onCheckedChange(true); tree = render();
  const summary = controls(tree, 'Popover')[0];
  // Pointer entry must not open before the trigger click (which would close it again).
  controls(tree, 'Badge').find(node => node.props.onPointerEnter).props.onPointerEnter({ pointerType: 'mouse' });
  tree = render();
  assert.equal(controls(tree, 'Popover')[0].props.open, false);
  summary.props.onOpenChange(true); tree = render();
  tree.props.onOpenChange(false); tree = render();
  assert.equal(tree.props.open, true);
  assert.equal(controls(tree, 'Popover')[0].props.open, false);
  assert.equal(controls(tree, 'Checkbox')[0].props.checked, true);
  tree.props.onOpenChange(false); tree = render();
  assert.equal(tree.props.open, false);
});

test('event-name search finds recurrences without trimming their class distribution', () => {
  const available = classes.map(item => ({ ...item, eventName: item.id === 'group-a-1' ? 'Speaking workshop' : 'Regular class' }));
  const { render } = harness(available);
  let tree = render(); tree.props.onOpenChange(true); tree = render();
  controls(tree, 'Input')[0].props.onChange({ target: { value: ' WORKSHOP ' } }); tree = render();
  const recurrences = controls(tree, 'Checkbox');
  assert.equal(recurrences.length, 1);
  assert.equal(recurrences[0].props['aria-label'], 'Select A2 Group');
  recurrences[0].props.onCheckedChange(true); tree = render();
  button(tree, 'Continue').props.onClick(); tree = render();
  const group = controls(tree, 'Accordion')[0].props.items[0];
  assert.equal(nodes(group.content, node => node.props?.row)[0].props.row.item.id, 'group-a-0');
  assert.equal(controls(group.actions, 'Select')[0].props.children[1].length, 3);
  assert.equal(controls(group.content, 'Select').length, 0);
});

test('recurrence selection includes classes beyond thirty days without a period filter', () => {
  const later = { ...classes[0], id: 'later-class', title: 'Later group', date: '2026-12-15', recurrence: { repeats: true, seriesId: 'later-series' } };
  const { render } = harness([...classes, later]);
  let tree = render(); tree.props.onOpenChange(true); tree = render();
  assert.equal(controls(tree, 'DateRangePicker').length, 0);
  assert.equal(controls(tree, 'CalendarFilterPopover').length, 1);
  const recurrence = controls(tree, 'Checkbox').find(node => node.props['aria-label'] === 'Select Later group');
  assert.ok(recurrence, 'recurrences after the former thirty-day window remain available');
  recurrence.props.onCheckedChange(true); tree = render();
  button(tree, 'Continue').props.onClick(); tree = render();
  const group = controls(tree, 'Accordion')[0].props.items[0];
  assert.equal(nodes(group.content, node => node.props?.row)[0].props.row.item.id, 'later-class');
});

test('lesson plan selection and starting classes are independent for each recurrence', () => {
  const { render, applied } = harness();
  let tree = render(); tree.props.onOpenChange(true); tree = render();
  controls(tree, 'Checkbox').forEach(node => node.props.onCheckedChange(true)); tree = render();
  button(tree, 'Continue').props.onClick(); tree = render();
  let groups = controls(tree, 'Accordion')[0].props.items;
  controls(groups[0].actions, 'Select')[0].props.onChange({ target: { value: 'group-a-1' } });
  const firstPlan = nodes(groups[0].content, node => node.props?.row)[0];
  controls(firstPlan.type(firstPlan.props), 'Checkbox')[0].props.onCheckedChange(false);
  controls(groups[1].actions, 'Select')[0].props.onChange({ target: { value: 'group-b-2' } }); tree = render();
  groups = controls(tree, 'Accordion')[0].props.items;
  assert.equal(controls(groups[0].actions, 'Select')[0].props.value, 'group-a-1');
  assert.equal(controls(groups[1].actions, 'Select')[0].props.value, 'group-b-2');
  assert.equal(nodes(groups[0].content, node => node.props?.row)[0].props.row.selected, false);
  assert.equal(nodes(groups[1].content, node => node.props?.row)[0].props.row.selected, true);
  const apply = controls(tree, 'Button').find(node => Array.isArray(node.props.children) && node.props.children[0] === 'Apply sequence');
  apply.props.onClick();
  assert.deepEqual(Array.from(applied[0], entry => [entry.request.id, entry.plan.id]), [['group-a-1', 'plan-2'], ['group-b-2', 'plan-1']]);
});

test('recurrence selection precedes distribution, Back preserves plan selection and start class, and only selected groups apply', () => {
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
  assert.equal(controls(tree, 'Accordion')[0].props.value.length, 0);
  assert.equal(button(tree, 'Cancel'), undefined);
  assert.equal(controls(tree, 'Checkbox').length, 0);
  assert.equal(controls(tree, 'CalendarFilterPopover').length, 0);
  const group = controls(tree, 'Accordion')[0].props.items[0];
  assert.equal(controls(tree, 'Accordion')[0].props.items.length, 1);
  assert.equal(controls(group.actions, 'Select')[0].props['aria-label'], 'Start sequence on for A2 Group');
  const row = nodes(group.content, node => node.props?.row)[0];
  const rowTree = row.type(row.props);
  const include = controls(rowTree, 'Checkbox')[0];
  assert.equal(include.props.checked, true);
  assert.match(include.props['aria-label'], /Include lesson plan/);
  controls(group.actions, 'Select')[0].props.onChange({ target: { value: 'group-a-1' } });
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
  assert.deepEqual(Array.from(applied[0], entry => [entry.request.id, entry.plan.id]), [['group-a-1', 'plan-2']]);
  const feedback = controls(render(), 'Feedback')[0];
  assert.deepEqual(Array.from(feedback.props.groups, group => [group.title, Array.from(group.classes, item => [item.id, item.planTitle])]), [['A2 Group', [['group-a-1', 'Plan 2']]]]);
});

test('completion groups confirmed classes by series identity and lists unassigned plans separately', () => {
  const available = [classes[0], ...classes.slice(3)];
  const { render } = harness(available);
  let tree = render(); tree.props.onOpenChange(true); tree = render();
  for (const checkbox of controls(tree, 'Checkbox')) checkbox.props.onCheckedChange(true);
  tree = render();
  assert.equal(controls(tree, 'Checkbox').filter(node => node.props.checked).length, 2);
  button(tree, 'Continue').props.onClick(); tree = render();
  controls(tree, 'Button').find(node => Array.isArray(node.props.children) && node.props.children[0] === 'Apply sequence').props.onClick();
  const feedback = controls(render(), 'Feedback')[0];
  assert.equal(feedback.props.successTitle, 'Sequence partially applied');
  assert.deepEqual(Array.from(feedback.props.groups, group => [group.title, group.classes.length, Array.from(group.unassigned)]), [['A2 Group', 1, ['Plan 2']], ['B1 Group', 2, []]]);
  assert.deepEqual(Array.from(feedback.props.groups[1].classes, item => [item.date, item.planTitle]), [['2026-10-21', 'Plan 1'], ['2026-10-22', 'Plan 2']]);
});


test('completion sends every confirmed destination to the Planner and persists sequence origin with missing plans', () => {
  const { render, reviews, sources } = harness([classes[0], ...classes.slice(3)]);
  let tree = render(); tree.props.onOpenChange(true); tree = render();
  assert.equal(tree.props.layout, 'workspace');
  for (const checkbox of controls(tree, 'Checkbox')) checkbox.props.onCheckedChange(true);
  tree = render(); button(tree, 'Continue').props.onClick(); tree = render();
  controls(tree, 'Button').find(node => Array.isArray(node.props.children) && node.props.children[0] === 'Apply sequence').props.onClick();
  assert.equal(render().props.layout, 'workspace');
  assert.equal(render().props.size, 'wide');
  controls(render(), 'Feedback')[0].props.onViewPlanner();
  assert.equal(reviews[0].title, 'Example sequence');
  assert.deepEqual(Array.from(reviews[0].ids), ['group-a-0', 'group-b-0', 'group-b-1']);
  assert.equal(sources[0].kind, 'sequence');
  assert.equal(sources[0].sourceId, 'example');
  assert.deepEqual(Array.from(sources[0].unassigned), ['A2 Group: Plan 2']);
  assert.equal(render().props.open, false);
});
