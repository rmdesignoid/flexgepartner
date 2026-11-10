import type { Application, PlannerClass } from './bulk-planning';

export type ApplicationSource = { kind: 'plan' | 'sequence'; title: string; sourceId: string; unassigned?: string[] };
export type PlanningReview = { classIds: string[]; title: string; unassigned?: string[] };

/** Count sequence operations once, even when they apply several plans to several classes. */
export function sequenceApplicationCount(applications: Application[], sequenceId: string) {
  return new Set(applications.filter(record => record.source?.kind === 'sequence' && record.source.sourceId === sequenceId).map(record => record.batchId || record.id)).size;
}

/** Legacy records remain readable without inventing a sequence origin. */
export function applicationBatches(applications: Application[]) {
  const batches = new Map<string, Application[]>();
  for (const record of applications) {
    const id = record.batchId || record.id;
    const records = batches.get(id) ?? [];
    records.push(record);
    batches.set(id, records);
  }
  return [...batches].map(([id, records]) => ({
    id, records: records.slice().sort((a, b) => a.date.localeCompare(b.date) || a.startMinutes - b.startMinutes),
    appliedAt: records[0].appliedAt,
    kind: records[0].source?.kind,
    title: records[0].source?.title ?? [...new Set(records.map(record => record.snapshot.title))].join(' · '),
    unassigned: records[0].source?.unassigned ?? [],
  })).sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
}

export type ApplicationHistoryFilter = 'all' | 'plan' | 'sequence';

/** Group by when the operation happened, never by the destination class date. */
export function applicationHistoryDays(applications: Application[], filter: ApplicationHistoryFilter = 'all') {
  const days = new Map<string, ReturnType<typeof applicationBatches>>();
  for (const batch of applicationBatches(applications)) {
    if (filter !== 'all' && batch.kind !== filter) continue;
    const date = new Date(batch.appliedAt);
    const key = Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date) : 'unknown';
    const batches = days.get(key) ?? [];
    batches.push(batch);
    days.set(key, batches);
  }
  return [...days].map(([date, batches]) => ({ date, batches }));
}

export function applicationState(record: Application, classes: PlannerClass[], applications: Application[]) {
  const item = classes.find(item => item.id === record.eventId);
  if (!item) return 'Class unavailable';
  const latest = applications.slice().reverse().find(candidate => candidate.eventId === item.id && candidate.eventVersion === item.version);
  return latest?.id === record.id && item.planId === record.snapshot.id ? 'Current planning' : 'Previous application';
}

/** Use real dates so review includes weekends and classes beyond the first week. */
export function reviewDateKeys<T>(events: T[], dateForEvent: (event: T) => string) {
  return [...new Set(events.map(dateForEvent))].sort();
}

export function reviewPeriodDates<T>(events: T[], dateForEvent: (event: T) => string) {
  const dates = reviewDateKeys(events, dateForEvent);
  if (!dates.length) return [];
  const first = new Date(dates[0] + 'T12:00:00Z');
  const last = new Date(dates[dates.length - 1] + 'T12:00:00Z');
  first.setUTCDate(first.getUTCDate() - first.getUTCDay());
  last.setUTCDate(last.getUTCDate() + 6 - last.getUTCDay());
  return [first.toISOString().slice(0, 10), last.toISOString().slice(0, 10)];
}

export function reviewScheduleEvents<T>(events: T[], period: readonly string[], dateForEvent: (event: T) => string) {
  if (!period.length) return [];
  return events.filter(event => dateForEvent(event) >= period[0] && dateForEvent(event) <= period[period.length - 1]);
}
