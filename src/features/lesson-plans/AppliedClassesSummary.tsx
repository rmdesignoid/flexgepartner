import { BookCheck, BookOpenCheck, CircleCheck, ExternalLink } from 'lucide-react';
import { LinkButton, Spinner, StatusBadge } from '@/src/design-system';
import { ClassIdentity } from './ClassIdentity';
import type { ApplicationSummaryGroup } from './application-summary';

const time = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
const date = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

export function AppliedClassesSummary({ groups, onOpenClass, applicationProgress }: { groups: ApplicationSummaryGroup[]; onOpenClass?: (classId: string) => void; applicationProgress?: number }) {
  const classIds = groups.flatMap(group => group.classes.map(item => item.id));
  const completed = Math.floor(classIds.length * Math.max(0, Math.min(100, applicationProgress ?? 0)) / 100);
  return <div className="planning-result-groups" aria-label="Application results">{groups.filter(group => group.classes.length > 0).map(group => <section key={group.id} aria-label={group.title ?? 'Applied classes'}>
    {group.title && <h3 className="planning-result-group-heading">{group.title}</h3>}
    {group.classes.length > 0 && <ul className="planning-result-classes" aria-label={group.title ? `Applied classes for ${group.title}` : 'Applied classes'}>{group.classes.map(item => <li key={item.id} className="planning-result-row--text">
        <div className="planning-result-details">
          <time className="planning-result-date" dateTime={`${item.date}T${time(item.startMinutes)}`}><span className="planning-result-day">{date(item.date)}</span><span>{time(item.startMinutes)}–{time(item.startMinutes + item.duration)}</span></time>
          <div className="planning-result-class-copy"><div className="planning-result-heading"><ClassIdentity item={{ ...item, title: item.title ?? group.title ?? 'Class' }} /><h4 className="planning-result-title">{item.title ?? group.title}</h4><StatusBadge status={item.status ?? 'Planned'} startIcon={item.status === 'Taught' ? <BookCheck aria-hidden="true" /> : <BookOpenCheck aria-hidden="true" />} /></div>{group.title && <p className="planning-result-plan">{item.planTitle}</p>}</div>
        </div>
        <div className="planning-result-row-actions">{applicationProgress !== undefined && <span className={`planning-result-application-state${classIds.indexOf(item.id) < completed ? ' is-complete' : ''}`} role="img" aria-label={classIds.indexOf(item.id) < completed ? 'Application complete' : 'Applying lesson plan'}>{classIds.indexOf(item.id) < completed ? <CircleCheck size={20} aria-hidden="true" /> : <Spinner />}</span>}{onOpenClass && <LinkButton variant="outline" size="small" href={`/?planningClass=${encodeURIComponent(item.id)}`} target="_blank" rel="noopener noreferrer" endIcon={<ExternalLink />} aria-label={`Open planning for ${item.title ?? group.title} on ${date(item.date)} at ${time(item.startMinutes)} (opens in a new tab)`}>Open planning</LinkButton>}</div>
    </li>)}</ul>}
  </section>)}</div>;
}
