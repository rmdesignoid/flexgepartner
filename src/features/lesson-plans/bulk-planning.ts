import type { LessonPlan } from './data';

export type PlanSnapshot = { thumbnail?: string; id: string; title: string; classGoal: string; grammarTopics: string[]; resourceTitles: string[]; procedures: string; sourceId: string; sourceVersion: string };
export type PlannerClass = { kind?: string; color?: string; avatarSrc?: string; recurrence?: { repeats: boolean; seriesId?: string }; eventName?: string; groupName?: string; studentName?: string; teacherNames?: string[]; id: string; title: string; date: string; startMinutes: number; duration: number; status: string; classStatus?: string; planTitle?: string; planId?: string; version: string; sourceId?: string; sourceVersion?: string };
export type Application = { source?: import("./application-history").ApplicationSource; id: string; batchId: string; eventId: string; eventVersion: string; classTitle: string; date: string; startMinutes: number; appliedAt: string; snapshot: PlanSnapshot };
export type SequenceAssignment = { plan: LessonPlan; request: ApplicationRequest };
export type ApplicationRequest = { id: string; fingerprint: string };
export type ApplicationResult = { id: string; title: string; date: string; success: boolean; message: string };
export const applicationStorageKey = 'flexge-lesson-plan-applications-v1';

export function matchesClassSearch(item: PlannerClass, query: string) {
  const search = query.trim().toLocaleLowerCase();
  return !search || [item.title, item.eventName, item.studentName, item.groupName].some(value => value?.toLocaleLowerCase().includes(search));
}

const content: Record<string, { resources: string[]; procedures: string }> = {
  sports: { resources: ['Sports vocabulary cards', 'Abilities interview worksheet'], procedures: 'Warm-up: name familiar sports. Model can / can’t and like / dislike. Students interview a partner about abilities and preferences, then share their findings. Finish with feedback and an exit question.' },
  zoo: { resources: ['Animal picture cards', 'Habitat comparison worksheet'], procedures: 'Introduce animal vocabulary, describe habitats using there is / are, and compare animals in pairs. Finish with a short description of a favorite animal.' },
  trip: { resources: ['Weekend destination cards', 'Travel role-play worksheet'], procedures: 'Discuss weekend destinations. Model questions for recommendations and going to for future plans. Students plan a trip in pairs and present their itinerary. Close with language feedback.' },
};

export function snapshotForPlan(plan: LessonPlan): PlanSnapshot {
  return { id: `library:${plan.id}:${plan.updatedAt}`, title: plan.title, classGoal: plan.goal, thumbnail: plan.thumbnail, grammarTopics: [...plan.grammars], resourceTitles: [...(plan.resources ?? content[plan.id]?.resources ?? [])], procedures: plan.procedures ?? content[plan.id]?.procedures ?? '', sourceId: plan.id, sourceVersion: plan.updatedAt };
}
export function classFingerprint(item: PlannerClass) {
  return JSON.stringify([item.id, item.date, item.startMinutes, item.duration, item.status, item.classStatus, item.planId, item.version]);
}
export function planningClock(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const part = (name: string) => parts.find(item => item.type === name)!.value;
  return { date: `${part('year')}-${part('month')}-${part('day')}`, minutes: Number(part('hour')) * 60 + Number(part('minute')) + Number(part('second')) / 60 + now.getMilliseconds() / 60000 };
}
export function unavailableReason(item: PlannerClass, plan: LessonPlan) {
  if (plan.status !== 'Published') return 'Publish this plan before applying it.';
  if (['Canceled', 'Student no-show', 'Reschedule pending'].includes(item.classStatus ?? '')) return `Class status: ${item.classStatus}.`;
  if (!Number.isFinite(Date.parse(item.date + 'T00:00:00Z')) || !Number.isInteger(item.startMinutes) || item.startMinutes < 0 || item.startMinutes >= 1440) return 'Class date or time is unavailable.';
  return '';
}
export function needsReplacement(item: PlannerClass) {
  return Boolean(item.planId || item.planTitle || ['Planning', 'Planned'].includes(item.status));
}
export function currentPlanLabel(item: PlannerClass) {
  if (item.sourceId) return `Lesson plan: ${item.planTitle ?? 'Applied plan'}`;
  if (item.planTitle) return `Custom lesson plan: ${item.planTitle}`;
  return needsReplacement(item) ? 'Custom lesson plan' : 'No lesson plan assigned';
}
export function reviewApplications(classes: PlannerClass[], plan: LessonPlan, requests: ApplicationRequest[]): ApplicationResult[] {
  return [...new Map(requests.map(request => [request.id, request])).values()].map(request => {
    const item = classes.find(candidate => candidate.id === request.id);
    const message = !item ? 'Class no longer available.' : unavailableReason(item, plan) || (classFingerprint(item) !== request.fingerprint ? 'Class changed. Select it again.' : 'Applied');
    return { id: request.id, title: item?.title ?? 'Unavailable class', date: item?.date ?? '', success: message === 'Applied', message };
  });
}
export function reviewSequenceApplications(classes: PlannerClass[], assignments: SequenceAssignment[]): ApplicationResult[] {
  const unique = [...new Map(assignments.map(entry => [entry.request.id, entry])).values()];
  const results = unique.map(({ plan, request }) => reviewApplications(classes, plan, [request])[0]);
  return results.some(result => !result.success)
    ? results.map(result => result.success ? { ...result, success: false, message: "Nothing applied. Review changed classes and try again." } : result)
    : results;
}
export function readApplications(): Application[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(applicationStorageKey) ?? '[]');
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is Application => item && typeof item.id === 'string' && typeof item.eventId === 'string' && typeof item.eventVersion === 'string' && typeof item.appliedAt === 'string' && typeof item.classTitle === 'string' && typeof item.date === 'string' && typeof item.snapshot?.sourceId === 'string' && typeof item.snapshot?.sourceVersion === 'string' && typeof item.snapshot?.procedures === 'string' && Array.isArray(item.snapshot?.grammarTopics) && Array.isArray(item.snapshot?.resourceTitles));
  } catch { return []; }
}
