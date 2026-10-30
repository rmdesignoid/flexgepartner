import { ArrowUpRight } from 'lucide-react';
import { IconButton } from '@/src/design-system';
import type { ApplicationSummaryGroup } from './application-summary';

const time = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
const date = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

export function AppliedClassesSummary({ groups, onOpenClass }: { groups: ApplicationSummaryGroup[]; onOpenClass?: (classId: string) => void }) {
  return <div className="planning-result-groups" aria-label="Application results">{groups.filter(group => group.classes.length > 0).map(group => <section key={group.id} aria-label={group.title ?? 'Applied classes'}>
    {group.title && <h3 className="planning-result-group-heading">{group.title}</h3>}
    {group.classes.length > 0 && <ul className="planning-result-classes" aria-label={group.title ? `Applied classes for ${group.title}` : 'Applied classes'}>{group.classes.map(item => <li key={item.id} className={item.thumbnail ? undefined : "planning-result-row--text"}>
        {item.thumbnail && <img className="planning-result-thumbnail" src={'/lesson-plans/' + item.thumbnail} width={56} height={40} alt="" />}
        <div className="planning-result-details">
          {!group.title && <p className="planning-result-class-title">{item.title}</p>}
          <h4 className="planning-result-title">{item.planTitle}</h4>
          <p className="planning-result-date"><time dateTime={`${item.date}T${time(item.startMinutes)}`}>{date(item.date)} · {time(item.startMinutes)}</time></p>
          {item.goal && <p className="planning-result-goal">{item.goal}</p>}
        </div>
        {onOpenClass && <IconButton variant="ghost" size="small" icon={<ArrowUpRight />} label={`Open planning for ${item.planTitle} on ${date(item.date)} at ${time(item.startMinutes)}`} title="Open planning" onClick={() => onOpenClass(item.id)} />}
    </li>)}</ul>}
  </section>)}</div>;
}
