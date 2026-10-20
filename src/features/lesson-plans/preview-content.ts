import { exampleLessonPlans, type LessonPlan } from './data';
import { snapshotForPlan } from './bulk-planning';

/** Fill absent demo content for already-open previews without replacing edited fields. */
export function lessonPlanPreviewContent(plan: LessonPlan) {
  const example = exampleLessonPlans.find(item => item.id === plan.id && item.updatedAt === plan.updatedAt);
  return {
    ...snapshotForPlan(plan),
    classSummary: plan.classSummary ?? example?.classSummary,
    whiteboardThumbnail: plan.whiteboardThumbnail ?? example?.whiteboardThumbnail,
    resourceNotes: plan.resourceNotes ?? example?.resourceNotes,
    procedureSteps: plan.procedureSteps ?? example?.procedureSteps,
  };
}
