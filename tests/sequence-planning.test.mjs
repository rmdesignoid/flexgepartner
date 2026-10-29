import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import test from "node:test";
import ts from "typescript";
function load(path, dependencies = {}) {
  const context = createContext({ exports: {}, require: name => dependencies[name] });
  runInContext(ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, context);
  return context.exports;
}
const bulk = load("../src/features/lesson-plans/bulk-planning.ts");
const filterModel = load("../src/features/planner/filter-model.ts");
const { distributeSequence, filterSequenceClasses, recurringSeries, sequenceAssignments, scheduleSequencePlans, sequenceDistributionNotice, sequenceUnchangedClasses, sequenceClassRows } = load("../src/features/lesson-plans/sequence-planning.ts", { "./bulk-planning": bulk, "../planner/filter-model": filterModel });
const now = new Date("2026-10-19T12:00:00Z");
const plans = [1, 2, 3].map(i => ({ id: "lp" + i, title: "LP" + i, status: "Published", updatedAt: "2026-10-01", levels: ["A1"], grammars: [], tags: [] }));
const classes = ["A", "B", "C", "D"].map((id, i) => ({ id, title: "Group", date: "2026-10-" + (20 + i), startMinutes: 600, duration: 60, status: "To Plan", classStatus: "Scheduled", version: "1", recurrence: { repeats: true, seriesId: "series-1" } }));
const mapping = rows => Array.from(rows, row => [row.item.id, row.plan?.id ?? null]);
const emptyFilters = { group: [], teacher: [], student: [], classStatus: [], planningStatus: [] };

test('short series explains available classes and partial application without impossible advice', () => {
  const sixPlans = Array.from({ length: 6 }, (_, i) => ({ ...plans[0], id: 'plan-' + i }));
  const preview = scheduleSequencePlans(classes.slice(0, 2), sixPlans, new Set());
  const notice = sequenceDistributionNotice(preview);
  assert.equal(notice.title, '2 classes available from the selected start');
  assert.equal(notice.description, '2 of 6 lesson plans are selected. The remaining 4 are unselected because no eligible classes are available.');
  assert.equal(preview.canScheduleMoreEarlier, false);
  assert.equal(preview.selectedCount, 2);
  assert.deepEqual(Array.from(preview.rows, row => row.selected), [true, true, false, false, false, false]);
  assert.equal(preview.rows.slice(2).every(row => row.unavailable), true);
});

test('automatic deselection recovers when dates open up and preserves manual exclusions', () => {
  const late = scheduleSequencePlans(classes, plans, new Set(['lp1']), 'D');
  assert.deepEqual(Array.from(late.rows, row => [row.selected, row.unavailable]), [[false, false], [true, false], [false, true]]);
  const earlier = scheduleSequencePlans(classes, plans, new Set(['lp1']), 'A');
  assert.deepEqual(Array.from(earlier.rows, row => row.selected), [false, true, true]);
  const freed = scheduleSequencePlans(classes, plans, new Set(['lp1', 'lp2']), 'D');
  assert.equal(freed.rows[2].selected, true);
  assert.equal(freed.rows[2].item.id, 'D');
});

test('later start offers earlier dates only when they increase the number of assignments', () => {
  const preview = scheduleSequencePlans(classes, plans, new Set(), 'D');
  assert.equal(preview.availableClasses, 1);
  assert.equal(sequenceDistributionNotice(preview).title, '1 class available from the selected start');
  assert.match(sequenceDistributionNotice(preview).description, /Choose an earlier starting class/);
  const blockedEarlier = classes.map(item => item.id === 'D' ? item : { ...item, classStatus: 'Canceled' });
  assert.equal(scheduleSequencePlans(blockedEarlier, plans, new Set(), 'D').canScheduleMoreEarlier, false);
});

test('availability skips blocked classes and notices update after changing selection', () => {
  const destinations = classes.slice(0, 3).map(item => item.id === 'B' ? { ...item, classStatus: 'Canceled' } : item);
  const partial = scheduleSequencePlans(destinations, plans, new Set());
  assert.equal(partial.availableClasses, 2);
  assert.equal(partial.missing, 1);
  assert.match(sequenceDistributionNotice(partial).description, /remaining 1 is unselected/);
  assert.equal(sequenceDistributionNotice(scheduleSequencePlans(destinations, plans, new Set(['lp3']))), null);
  assert.equal(sequenceDistributionNotice(scheduleSequencePlans(destinations, plans, new Set(), 'B')).title, 'No starting class available');
  assert.equal(sequenceDistributionNotice(scheduleSequencePlans(destinations, plans, new Set(plans.map(plan => plan.id)))).title, 'No lesson plans selected');
});

test('excluded lesson plans leave no gaps and preserve original plan positions', () => {
  const preview = scheduleSequencePlans(classes, plans, new Set(['lp2']), 'B');
  assert.deepEqual(Array.from(preview.rows, row => [row.plan.id, row.position, row.selected, row.item?.id ?? null]), [['lp1', 1, true, 'B'], ['lp2', 2, false, null], ['lp3', 3, true, 'C']]);
  assert.deepEqual(Array.from(preview.assignments, entry => [entry.plan.id, entry.request.id]), [['lp1', 'B'], ['lp3', 'C']]);
  assert.equal(preview.missing, 0);
});

test('late starts report only selected plans without a class and never wrap to earlier dates', () => {
  const preview = scheduleSequencePlans(classes, plans, new Set(), 'D');
  assert.equal(preview.missing, 2);
  assert.deepEqual(Array.from(preview.assignments, entry => entry.request.id), ['D']);
  assert.equal(preview.rows[1].selected, false);
  assert.equal(preview.rows[1].item, undefined);
});

test('unavailable classes are skipped and cannot be chosen as a sequence start', () => {
  const examples = classes.map(item => item.id === 'C' ? { ...item, classStatus: 'Canceled' } : item);
  const preview = scheduleSequencePlans(examples, plans, new Set(['lp3']), 'B');
  assert.deepEqual(Array.from(preview.assignments, entry => entry.request.id), ['B', 'D']);
  assert.equal(preview.startClasses.some(item => item.id === 'C'), false);
  const stale = scheduleSequencePlans(examples, plans, new Set(), 'C');
  assert.equal(stale.validStart, false);
  assert.equal(stale.assignments.length, 0);
});

test('all plans can be excluded without creating assignments or false missing-plan warnings', () => {
  const preview = scheduleSequencePlans(classes, plans, new Set(plans.map(plan => plan.id)));
  assert.equal(preview.selectedCount, 0);
  assert.equal(preview.missing, 0);
  assert.equal(preview.assignments.length, 0);
});

test('matching plans can be reapplied while excluded and draft plans create no writes', () => {
  const examples = classes.map(item => item.id === 'B' ? { ...item, sourceId: 'lp1', sourceVersion: plans[0].updatedAt } : item);
  const preview = scheduleSequencePlans(examples, [plans[0], { ...plans[1], status: 'Draft' }, plans[2]], new Set(), 'B');
  assert.equal(preview.rows[0].item.id, 'B');
  assert.equal(preview.rows[1].selected, false);
  assert.deepEqual(Array.from(preview.assignments, entry => [entry.plan.id, entry.request.id]), [['lp1', 'B'], ['lp3', 'C']]);
});

test("two selected recurrences can apply six plans including an existing planning replacement", () => {
  const destinations = [...classes.map(item => item.id === "A" ? { ...item, status: "Planned", planId: "existing", planTitle: "Previous plan" } : item), ...classes.map(item => ({ ...item, id: "second-" + item.id, recurrence: { repeats: true, seriesId: "series-2" } }))];
  const previews = recurringSeries(destinations).map(group => distributeSequence(group.classes, plans, new Set()));
  assert.equal(previews.flat().filter(row => row.replacement).length, 1);
  const assignments = previews.flatMap(sequenceAssignments);
  assert.equal(assignments.length, 6);
  assert.equal(bulk.reviewSequenceApplications(destinations, assignments).every(result => result.success), true);
});
test("period filters bound the entire distribution, including plans shifted past ignored classes", () => {
  const filtered = filterSequenceClasses(classes, { from: "2026-10-21", until: "2026-10-23", filters: emptyFilters, hideCanceled: false });
  assert.deepEqual(mapping(distributeSequence(filtered, plans, new Set(["C"]))), [["B", "lp1"], ["C", null], ["D", "lp2"]]);
  assert.equal(sequenceAssignments(distributeSequence(filtered, plans, new Set(["C"]))).some(entry => entry.request.id === "A"), false);
});
test("people and status filters combine without adding unmatched recurrence occurrences", () => {
  const examples = classes.map((item, i) => ({ ...item, groupName: i < 2 ? "A2" : "B1", teacherNames: i % 2 ? ["Ana"] : ["Lucas"], status: i === 1 ? "Planned" : "To Plan" }));
  const filtered = filterSequenceClasses(examples, { from: "", until: "", hideCanceled: false, filters: { ...emptyFilters, group: ["A2"], teacher: ["Ana"], planningStatus: ["Planned"] } });
  assert.deepEqual(Array.from(filtered, item => item.id), ["B"]);
});
test("hide canceled excludes canceled occurrences while preserving the other filters", () => {
  const examples = classes.map(item => item.id === "B" ? { ...item, classStatus: "Canceled" } : item);
  const filter = { from: "", until: "", filters: emptyFilters, hideCanceled: false };
  assert.equal(filterSequenceClasses(examples, filter).length, 4);
  assert.deepEqual(Array.from(filterSequenceClasses(examples, { ...filter, hideCanceled: true }), item => item.id), ["A", "C", "D"]);
});
test("ignoring B moves LP2 to C and LP3 to D without changing ignored planning", () => {
  const rows = distributeSequence([...classes].reverse(), plans, new Set(["B"]));
  assert.deepEqual(mapping(rows), [["A", "lp1"], ["B", null], ["C", "lp2"], ["D", "lp3"]]);
  assert.deepEqual(Array.from(sequenceAssignments(rows), entry => entry.request.id), ["A", "C", "D"]);
  assert.equal(rows[1].skipped, true);
});
test("unignoring restores the original distribution and overflow classes are untouched", () => {
  assert.deepEqual(mapping(distributeSequence(classes, plans, new Set())), [["A", "lp1"], ["B", "lp2"], ["C", "lp3"], ["D", null]]);
});
test("canceled classes do not consume sequence positions", () => {
  const blocked = classes.map(item => item.id === "B" ? { ...item, classStatus: "Canceled" } : item);
  const rows = distributeSequence(blocked, plans, new Set());
  assert.deepEqual(mapping(rows), [["A", "lp1"], ["B", null], ["C", "lp2"], ["D", "lp3"]]);
  assert.equal(rows[1].blocked, true);
});
test("recurrences are isolated by series identity and include historical classes", () => {
  const groups = recurringSeries([...classes, { ...classes[0], id: "other", recurrence: { repeats: true, seriesId: "series-2" } }, { ...classes[0], id: "single", recurrence: { repeats: false } }, { ...classes[0], id: "past", date: "2026-10-18" }]);
  assert.equal(groups.length, 2);
  assert.equal(groups.find(group => group.id === "series-1").classes.length, 5);
  assert.equal(groups.find(group => group.id === "series-2").classes.length, 1);
});
test("existing matching plans retain their position and remain eligible for reapplication", () => {
  const rows = distributeSequence(classes.map(item => item.id === "A" ? { ...item, sourceId: "lp1", sourceVersion: plans[0].updatedAt } : item), plans, new Set());
  assert.equal(rows[0].item.id, 'A');
  assert.deepEqual(Array.from(sequenceAssignments(rows), entry => entry.plan.id), ["lp1", "lp2", "lp3"]);
});
test("insufficient classes leave the remaining plans unassigned", () => {
  const rows = distributeSequence(classes, plans, new Set(["A", "B"]));
  assert.equal(rows.filter(row => row.plan).length, 2);
  assert.deepEqual(Array.from(sequenceAssignments(rows), entry => entry.plan.id), ["lp1", "lp2"]);
});

test("a complete recurrence and a partial recurrence apply their available ordered plans together", () => {
  const shortSeries = classes.slice(0, 2).map(item => ({ ...item, id: "short-" + item.id, recurrence: { repeats: true, seriesId: "short-series" } }));
  const destinations = [...classes, ...shortSeries];
  const assignments = recurringSeries(destinations).flatMap(group => sequenceAssignments(distributeSequence(group.classes, plans, new Set())));
  assert.equal(assignments.length, 5);
  assert.deepEqual(Array.from(assignments.filter(entry => entry.request.id.startsWith("short-")), entry => entry.plan.id), ["lp1", "lp2"]);
  assert.equal(bulk.reviewSequenceApplications(destinations, assignments).every(result => result.success), true);
});

test("partial application skips ignored and canceled classes while still rejecting changed destinations", () => {
  const destinations = classes.map(item => item.id === "B" ? { ...item, classStatus: "Canceled" } : item);
  const assignments = sequenceAssignments(distributeSequence(destinations, plans, new Set(["A"])));
  assert.deepEqual(Array.from(assignments, entry => [entry.request.id, entry.plan.id]), [["C", "lp1"], ["D", "lp2"]]);
  assert.equal(bulk.reviewSequenceApplications(destinations, assignments).every(result => result.success), true);
  const changed = destinations.map(item => item.id === "C" ? { ...item, version: "2" } : item);
  assert.equal(bulk.reviewSequenceApplications(changed, assignments).every(result => !result.success), true);
});
test("a longer recurrence applies each sequence plan once and excludes all surplus classes", () => {
  const longer = Array.from({ length: 8 }, (_, index) => ({ ...classes[0], id: String.fromCharCode(65 + index), date: "2026-10-" + (20 + index) }));
  const original = JSON.stringify(longer);
  const rows = distributeSequence(longer, plans, new Set());
  assert.deepEqual(Array.from(sequenceAssignments(rows), entry => [entry.request.id, entry.plan.id]), [["A", "lp1"], ["B", "lp2"], ["C", "lp3"]]);
  assert.deepEqual(Array.from(rows.filter(row => row.outside), row => row.item.id), ["D", "E", "F", "G", "H"]);
  assert.equal(rows.filter(row => row.outside).every(row => !row.plan && !row.skipped), true);
  assert.equal(JSON.stringify(longer), original);
});
test("ignoring a class pulls the next surplus class into the sequence and updates the outside count", () => {
  const longer = Array.from({ length: 8 }, (_, index) => ({ ...classes[0], id: String.fromCharCode(65 + index), date: "2026-10-" + (20 + index) }));
  const rows = distributeSequence(longer, plans, new Set(["B"]));
  assert.deepEqual(Array.from(sequenceAssignments(rows), entry => [entry.request.id, entry.plan.id]), [["A", "lp1"], ["C", "lp2"], ["D", "lp3"]]);
  assert.equal(rows.filter(row => row.skipped).length, 1);
  assert.equal(rows.filter(row => row.outside).length, 4);
  assert.equal(rows.find(row => row.item.id === "D").outside, false);
  assert.equal(distributeSequence(longer, plans, new Set()).filter(row => row.outside).length, 5);
});
test("a changed destination rejects the entire sequence batch to preserve its order", () => {
  const assignments = sequenceAssignments(distributeSequence(classes, plans, new Set()));
  const changed = classes.map(item => item.id === "B" ? { ...item, version: "2" } : item);
  const results = bulk.reviewSequenceApplications(changed, assignments);
  assert.equal(results.length, 3);
  assert.equal(results.every(result => !result.success), true);
  assert.match(results.find(result => result.id === "B").message, /changed/);
  assert.equal(bulk.reviewSequenceApplications(classes, assignments).every(result => result.success), true);
});


test('all twelve series classes remain visible across excluded plans, canceled dates and later starts', () => {
  const series = Array.from({ length: 12 }, (_, index) => ({ ...classes[0], id: 'class-' + index, date: '2026-11-' + String(index + 1).padStart(2, '0'), classStatus: index === 3 ? 'Canceled' : 'Scheduled', planTitle: 'Existing planning' }));
  const preview = scheduleSequencePlans(series, plans, new Set(['lp1']));
  const other = sequenceUnchangedClasses(series, preview.rows);
  assert.equal(preview.rows.filter(row => row.item).length, 2);
  assert.equal(other.length, 10);
  assert.equal(other.some(item => item.id === 'class-3' && item.classStatus === 'Canceled'), true);
  assert.equal(other.every(item => item.planTitle === 'Existing planning'), true);
  const later = scheduleSequencePlans(series, plans, new Set(['lp1']), 'class-7');
  assert.deepEqual(Array.from(later.rows.filter(row => row.item), row => row.item.id), ['class-7', 'class-8']);
  assert.equal(sequenceUnchangedClasses(series, later.rows).some(item => item.id === 'class-0'), true);
  assert.equal(sequenceUnchangedClasses(series, scheduleSequencePlans(series, plans, new Set(plans.map(plan => plan.id))).rows).length, 12);
});


test('unified list interleaves unchanged classes with assigned plans in date order', () => {
  const scheduled = scheduleSequencePlans(classes, plans, new Set(['lp1']), 'C');
  const entries = sequenceClassRows(classes, scheduled.rows);
  assert.equal(entries[0].row.plan.id, 'lp1');
  assert.deepEqual(Array.from(entries.slice(1), entry => entry.kind === 'plan' ? entry.row.item.id : entry.item.id), ['A', 'B', 'C', 'D']);
  assert.equal(entries.filter(entry => entry.kind === 'plan').length, 3);
  assert.equal(entries.filter(entry => entry.kind === 'class').length, 2);
});
