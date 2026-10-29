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
    const blocked = Boolean(reason);
    const skipped = ignored.has(item.id);
    if (skipped || blocked || !plan) return { item, plan: undefined, position: undefined, skipped, blocked, reason, replacement: false, outside: !plan && !skipped };
    cursor++;
    return { item, plan, position: cursor, skipped: false, blocked: false, reason: "", replacement: needsReplacement(item), outside: false };
  });
}
export function sequenceAssignments(rows: ReturnType<typeof distributeSequence>): SequenceAssignment[] {
  return rows.flatMap(row => row.plan ? [{ plan: row.plan, request: { id: row.item.id, fingerprint: classFingerprint(row.item) } }] : []);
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
    const requested = plan.status === 'Published' && !excludedPlanIds.has(plan.id);
    const assigned = requested ? distribution.find(row => row.plan?.id === plan.id) : undefined;
    return { plan, position: index + 1, selected: Boolean(assigned?.item), unavailable: requested && !assigned?.item, item: assigned?.item };
  });
  const assigned = rows.filter(row => row.item).length;
  const availableClasses = startIndex < 0 ? 0 : ordered.slice(startIndex).filter(item => included.some(plan => !unavailableReason(item, plan))).length;
  const canScheduleMoreEarlier = validStart && assigned < included.length && startIndex > 0
    && sequenceAssignments(distributeSequence(ordered, included, new Set())).length > assigned;
  return { rows, startClasses, startClassId: resolvedStartId, validStart, requestedCount: included.length, selectedCount: assigned, assigned, missing: included.length - assigned, availableClasses, canScheduleMoreEarlier, assignments: sequenceAssignments(distribution) };
}

export function sequenceDistributionNotice(group: ReturnType<typeof scheduleSequencePlans>) {
  if (!group.requestedCount) return { title: 'No lesson plans selected', description: 'Select a lesson plan below to include it in this series.' };
  if (!group.validStart) return { title: 'No starting class available', description: 'Choose an available starting class for this series.' };
  if (group.missing) return {
    title: `${group.availableClasses} ${group.availableClasses === 1 ? 'class' : 'classes'} available from the selected start`,
    description: `${group.selectedCount} of ${group.requestedCount} lesson plans are selected. The remaining ${group.missing} ${group.missing === 1 ? 'is' : 'are'} unselected because no eligible classes are available.${group.canScheduleMoreEarlier ? ' Choose an earlier starting class to apply more lesson plans.' : ''}`,
  };
  return null;
}

export function sequenceUnchangedClasses(classes: PlannerClass[], rows: ReturnType<typeof scheduleSequencePlans>['rows']) {
  const scheduledIds = new Set(rows.flatMap(row => row.item ? [row.item.id] : []));
  return classes.filter(item => !scheduledIds.has(item.id))
    .sort((a, b) => a.date.localeCompare(b.date) || a.startMinutes - b.startMinutes || a.id.localeCompare(b.id));
}

export function sequenceClassRows(classes: PlannerClass[], rows: ReturnType<typeof scheduleSequencePlans>['rows']) {
  type Entry = { kind: 'plan'; row: typeof rows[number] } | { kind: 'class'; item: PlannerClass };
  const assigned = new Map(rows.flatMap(row => row.item ? [[row.item.id, row] as const] : []));
  const excluded: Entry[] = rows.filter(row => !row.selected && !row.unavailable).map(row => ({ kind: 'plan', row }));
  const missing: Entry[] = rows.filter(row => row.unavailable).map(row => ({ kind: 'plan', row }));
  const dated: Entry[] = [...classes].sort((a, b) => a.date.localeCompare(b.date) || a.startMinutes - b.startMinutes || a.id.localeCompare(b.id))
    .map(item => { const row = assigned.get(item.id); return row ? { kind: 'plan', row } : { kind: 'class', item }; });
  return [...excluded, ...dated, ...missing];
}
