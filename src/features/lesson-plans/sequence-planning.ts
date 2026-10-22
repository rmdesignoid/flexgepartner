import { classFingerprint, needsReplacement, unavailableReason, type PlannerClass, type SequenceAssignment } from "./bulk-planning";
import type { LessonPlan } from "./data";
import { matchesCalendarFilters, type CalendarFilters } from "../planner/filter-model";

export function filterSequenceClasses(classes: PlannerClass[], { from, until, hideCanceled, filters }: { from: string; until: string; hideCanceled: boolean; filters: CalendarFilters }) {
  return classes.filter(item => (!from || item.date >= from) && (!until || item.date <= until)
    && (!hideCanceled || item.classStatus !== "Canceled") && matchesCalendarFilters(item, filters));
}

export type RecurringSeries = { id: string; title: string; classes: PlannerClass[] };
export function recurringSeries(classes: PlannerClass[]): RecurringSeries[] {
  const groups = new Map<string, RecurringSeries>();
  for (const item of classes) {
    const id = item.recurrence?.seriesId;
    if (!item.recurrence?.repeats || !id) continue;
    const group = groups.get(id) ?? { id, title: item.studentName ?? item.groupName ?? item.title, classes: [] };
    group.classes.push(item);
    groups.set(id, group);
  }
  return [...groups.values()].map(group => ({ ...group, classes: group.classes.sort((a, b) => a.date.localeCompare(b.date) || a.startMinutes - b.startMinutes || a.id.localeCompare(b.id)) }))
    .sort((a, b) => a.title.localeCompare(b.title));
}
export function distributeSequence(classes: PlannerClass[], plans: LessonPlan[], ignored: ReadonlySet<string>) {
  let cursor = 0;
  return [...classes].sort((a, b) => a.date.localeCompare(b.date) || a.startMinutes - b.startMinutes || a.id.localeCompare(b.id)).map(item => {
    const plan = plans[cursor];
    const reason = plan ? unavailableReason(item, plan) : "";
    const alreadyApplied = Boolean(plan && item.sourceId === plan.id && item.sourceVersion === plan.updatedAt);
    const blocked = Boolean(reason);
    const skipped = ignored.has(item.id);
    if (skipped || blocked || !plan) return { item, plan: undefined, position: undefined, skipped, blocked, reason, alreadyApplied: false, replacement: false, outside: !plan && !skipped };
    cursor++;
    return { item, plan, position: cursor, skipped: false, blocked: false, reason: "", alreadyApplied, replacement: !alreadyApplied && needsReplacement(item), outside: false };
  });
}
export function sequenceAssignments(rows: ReturnType<typeof distributeSequence>): SequenceAssignment[] {
  return rows.flatMap(row => row.plan && !row.alreadyApplied ? [{ plan: row.plan, request: { id: row.item.id, fingerprint: classFingerprint(row.item) } }] : []);
}

export function scheduleSequencePlans(classes: PlannerClass[], plans: LessonPlan[], excludedPlanIds: ReadonlySet<string>, startClassId = "") {
  const ordered = [...classes].sort((a, b) => a.date.localeCompare(b.date) || a.startMinutes - b.startMinutes || a.id.localeCompare(b.id));
  const published = plans.filter(plan => plan.status === 'Published');
  const startClasses = ordered.filter(item => published.some(plan => !unavailableReason(item, plan)));
  const resolvedStartId = startClassId || startClasses[0]?.id || "";
  const validStart = startClasses.some(item => item.id === resolvedStartId);
  const startIndex = validStart ? ordered.findIndex(item => item.id === resolvedStartId) : -1;
  const included = plans.filter(plan => plan.status === 'Published' && !excludedPlanIds.has(plan.id));
  const distribution = distributeSequence(startIndex < 0 ? [] : ordered.slice(startIndex), included, new Set());
  const rows = plans.map((plan, index) => {
    const selected = plan.status === 'Published' && !excludedPlanIds.has(plan.id);
    const assigned = selected ? distribution.find(row => row.plan?.id === plan.id) : undefined;
    return { plan, position: index + 1, selected, item: assigned?.item, alreadyApplied: assigned?.alreadyApplied ?? false };
  });
  const assigned = rows.filter(row => row.item).length;
  return { rows, startClasses, startClassId: resolvedStartId, validStart, selectedCount: included.length, assigned, missing: included.length - assigned, assignments: sequenceAssignments(distribution) };
}
