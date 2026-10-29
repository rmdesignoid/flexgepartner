import { ArrowUpRight } from 'lucide-react';
import { Badge, Button, Card } from '@/src/design-system';
import type { ApplicationSummaryGroup } from './application-summary';

const time = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
const date = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

export function AppliedClassesSummary({ groups, onOpenClass }: { groups: ApplicationSummaryGroup[]; onOpenClass?: (classId: string) => void }) {
  return <div className="planning-result-groups" aria-label="Application results">{groups.filter(group => group.classes.length > 0).map(group => <Card key={group.id} header={group.title ? <h3 className="planning-result-group-heading">{group.title}<span>{group.classes.length} {group.classes.length === 1 ? 'class' : 'classes'} updated</span></h3> : undefined}>
    {group.classes.length > 0 && <ul className="planning-result-classes" aria-label={group.title ? `Applied classes for ${group.title}` : 'Applied classes'}>{group.classes.map(item => <li key={item.id}>
      <div className={`planning-result-lesson${item.thumbnail ? '' : ' planning-result-lesson--no-thumbnail'}`}>
        {item.thumbnail && <img className="planning-result-thumbnail" src={'/lesson-plans/' + item.thumbnail} width={96} height={72} alt="" />}
        <div className="planning-result-details">
          <div className="planning-result-heading">
            <div className="planning-result-identity">
              {!group.title && <p className="planning-result-class-title">{item.title}</p>}
              <h4 className="planning-result-title">{item.planTitle}</h4>
            </div>
            <div className="planning-result-schedule">
              <p className="planning-result-date"><time dateTime={`${item.date}T${time(item.startMinutes)}`}>{date(item.date)} · {time(item.startMinutes)}</time></p>
              {onOpenClass && <Button variant="outline" size="small" endIcon={<ArrowUpRight />} aria-label={`Open planning for ${item.planTitle} on ${date(item.date)} at ${time(item.startMinutes)}`} onClick={() => onOpenClass(item.id)}>Open planning</Button>}
            </div>
          </div>
          <dl className="planning-result-fields">
            {item.goal && <div><dt>Objective</dt><dd>{item.goal}</dd></div>}
            <div><dt>Grammar</dt><dd className="planning-result-grammars">{item.grammars.length ? item.grammars.map(grammar => <Badge key={grammar}>{grammar}</Badge>) : 'No grammar topics'}<span className="planning-result-resource-meta"><span aria-hidden="true">·</span><span className="planning-result-resources">{item.resourceCount} {item.resourceCount === 1 ? 'resource' : 'resources'}</span></span></dd></div>
          </dl>
        </div>
      </div>
    </li>)}</ul>}
  </Card>)}</div>;
}
