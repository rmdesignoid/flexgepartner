import { ArrowUpRight } from 'lucide-react';
import { Badge, Button, Card } from '@/src/design-system';
import type { ApplicationSummaryGroup } from './application-summary';

const time = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
const date = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

export function AppliedClassesSummary({ groups, onOpenClass }: { groups: ApplicationSummaryGroup[]; onOpenClass?: (classId: string) => void }) {
  return <div className="planning-result-groups" aria-label="Application results">{groups.filter(group => group.classes.length > 0).map(group => <Card key={group.id} header={group.title ? <h3>{group.title}<span>{group.classes.length} {group.classes.length === 1 ? 'class' : 'classes'} updated</span></h3> : undefined}>
    {group.classes.length > 0 && <ul className="planning-result-classes" aria-label={group.title ? `Applied classes for ${group.title}` : 'Applied classes'}>{group.classes.map(item => <li key={item.id}>
      {!group.title && <h3>{item.title}</h3>}
      <p><time dateTime={item.date}>{date(item.date)}</time> · {time(item.startMinutes)}–{time(item.startMinutes + item.duration)}</p>
      <div className="planning-result-lesson">
        {item.thumbnail && <img className="planning-result-thumbnail" src={'/lesson-plans/' + item.thumbnail} width={96} height={72} alt="" />}
        <div className="planning-result-details">
          <p className="planning-result-plan"><span>Lesson plan applied</span><strong>{item.planTitle}</strong></p>
          {item.goal && <p className="planning-result-goal"><strong>Objective:</strong> {item.goal}</p>}
          <div className="planning-result-metadata"><span>Grammar:</span>{item.grammars.length ? item.grammars.map(grammar => <Badge key={grammar}>{grammar}</Badge>) : <span>No grammar topics</span>}<span>{item.resourceCount} {item.resourceCount === 1 ? 'resource' : 'resources'}</span></div>
          {onOpenClass && <div className="planning-result-lesson-action"><Button variant="outline" size="small" endIcon={<ArrowUpRight />} aria-label={`Open planning for ${item.planTitle} on ${date(item.date)} at ${time(item.startMinutes)}`} onClick={() => onOpenClass(item.id)}>Open planning</Button></div>}
        </div>
      </div>
    </li>)}</ul>}
  </Card>)}</div>;
}
