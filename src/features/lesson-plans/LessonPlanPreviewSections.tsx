/* eslint-disable @next/next/no-img-element -- Local SVG whiteboard previews are lesson content. */
import { FileText } from 'lucide-react';
import { Accordion, IconSlot } from '@/src/design-system';
import type { LessonPlan } from './data';
import { lessonPlanPreviewContent } from './preview-content';

export function LessonPlanPreviewSections({ plan }: { plan: LessonPlan }) {
  const preview = lessonPlanPreviewContent(plan);
  return <Accordion key={plan.id} density="compact" aria-label="Lesson plan content" items={[
    { value: 'resources', title: `Resources (${preview.resourceTitles.length})`, content: preview.resourceTitles.length
      ? <ul className="bulk-resource-list" aria-label="Lesson plan resources">{preview.resourceTitles.map(resource => <li key={resource}><span className="bulk-resource-icon" aria-hidden="true"><IconSlot size={16}><FileText /></IconSlot></span><span className="bulk-resource-copy"><span>{resource}</span>{preview.resourceNotes?.[resource] && <small>{preview.resourceNotes[resource]}</small>}</span></li>)}</ul>
      : <p>No resources added.</p> },
    { value: 'procedures', title: 'Procedures', content: preview.procedureSteps?.length
      ? <ol className="bulk-procedure-steps">{preview.procedureSteps.map(step => <li key={step.title}><div className="bulk-procedure-step-heading"><strong>{step.title}</strong><span>{step.duration}</span></div><p>{step.instructions}</p></li>)}</ol>
      : <p>{preview.procedures || 'No procedures added.'}</p> },
    { value: 'summary', title: 'Class summary', content: <p>{preview.classSummary || 'No class summary added.'}</p> },
    { value: 'whiteboard', title: 'Whiteboard', content: preview.whiteboardThumbnail
      ? <img className="bulk-whiteboard-thumbnail" src={`/lesson-plans/${preview.whiteboardThumbnail}`} width={800} height={480} alt={`Whiteboard preview for ${plan.title}`} />
      : <p>No whiteboard added.</p> },
  ]} />;
}
