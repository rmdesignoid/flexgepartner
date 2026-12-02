import type { ApplicationResult, PlannerClass, SequenceAssignment } from './bulk-planning';

export type AppliedClassSummary = { status?: "Planned" | "Taught"; kind?: string; color?: string; avatarSrc?: string; studentName?: string; id: string; title: string; date: string; startMinutes: number; duration: number; planTitle: string; thumbnail?: string; goal: string; grammars: string[]; resourceCount: number };
export type ApplicationSummaryGroup = { id: string; title?: string; classes: AppliedClassSummary[]; unassigned?: string[] };

// Capture the submitted class/plan pairing, and include only confirmed writes.
export function confirmedClassSummaries(classes: PlannerClass[], assignments: SequenceAssignment[], results: ApplicationResult[]): AppliedClassSummary[] {
  const saved = new Set(results.filter(result => result.success).map(result => result.id));
  const plans = new Map(assignments.map(({ request, plan }) => [request.id, plan]));
  return classes.filter(item => saved.has(item.id) && plans.has(item.id))
    .map(item => {
      const plan = plans.get(item.id)!;
      const status: AppliedClassSummary["status"] = item.status === "Taught" ? "Taught" : "Planned";
      return { status, kind: item.kind, color: item.color, avatarSrc: item.avatarSrc, studentName: item.studentName, id: item.id, title: item.title, date: item.date, startMinutes: item.startMinutes, duration: item.duration, planTitle: plan.title, thumbnail: plan.thumbnail, goal: plan.goal ?? '', grammars: [...(plan.grammars ?? [])], resourceCount: plan.resources?.length ?? 0 };
    })
    .sort((a, b) => a.date.localeCompare(b.date) || a.startMinutes - b.startMinutes || a.id.localeCompare(b.id));
}
