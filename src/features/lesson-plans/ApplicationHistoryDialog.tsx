"use client";
import { useState } from 'react';
import { ArrowUpRight, History } from 'lucide-react';
import { Accordion, Button, Dialog, EmptyState, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Tabs } from '@/src/design-system';
import type { BulkPlanningProps } from './BulkPlanningDialog';
import { applicationHistoryDays, applicationState, type ApplicationHistoryFilter } from './application-history';
import { LessonPlanSummary } from './LessonPlanSummary';
import { exampleLessonPlans, type LessonPlan } from './data';
import type { Application } from './bulk-planning';
import './application-history.css';

const date = (value: string) => value === 'unknown' ? 'Date unavailable' : new Date(value + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const classDate = (value: string) => new Date(value + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const time = (minutes: number) => String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
const applicationTime = (value: string) => Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleTimeString('en-US', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }) : '—';

function appliedPlan(record: Application): LessonPlan {
  const source = exampleLessonPlans.find(plan => plan.id === record.snapshot.sourceId);
  return {
    id: record.snapshot.sourceId, title: record.snapshot.title,
    goal: record.snapshot.classGoal ?? source?.goal ?? '',
    thumbnail: record.snapshot.thumbnail ?? source?.thumbnail,
    levels: [], grammars: [], tags: [], status: 'Published', updatedAt: record.snapshot.sourceVersion,
  };
}

export function ApplicationHistoryDialog({ applications, classes, onOpenClass, initialOrigin = 'plan' }: Pick<BulkPlanningProps, 'applications' | 'classes' | 'onOpenClass'> & { initialOrigin?: Exclude<ApplicationHistoryFilter, 'all'> }) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Exclude<ApplicationHistoryFilter, 'all'>>(initialOrigin);
  const days = applicationHistoryDays(applications, filter);
  return <Dialog open={open} onOpenChange={next => { setOpen(next); if (next) setFilter(initialOrigin); }} size="wide" layout="workspace" title="Application history" description="Lesson plans applied to classes, grouped by application date." headerContent={<Tabs size="regular" label="Application origin" value={filter} onChange={value => setFilter(value as Exclude<ApplicationHistoryFilter, 'all'>)} items={[{ value: 'plan', label: 'Lesson Plans Library' }, { value: 'sequence', label: 'Lesson Plan Sequence' }]} />} trigger={<Button variant="ghost" size="small" startIcon={<History />}>Application history</Button>} footer={<Button onClick={() => setOpen(false)}>Done</Button>}>
    <div className="application-history ds-root">

      <div className="application-history-timeline" key={String(open) + '-' + filter}>
        {!days.length ? <EmptyState title="No applications yet" description="No applications recorded for this collection." /> : days.map(day => <section className="application-history-day" key={day.date} aria-label={'Applications on ' + date(day.date)}>
          <h3 className="application-history-date">{date(day.date)}<span>{day.batches.length} {day.batches.length === 1 ? 'application' : 'applications'}</span></h3>
          <Accordion density="compact" items={day.batches.map(batch => ({
            value: batch.id,
            title: <span className="application-history-operation"><time dateTime={batch.appliedAt}>{applicationTime(batch.appliedAt)}</time><span className="application-history-name">{batch.title}</span><span className="application-history-meta">{batch.records.length} {batch.records.length === 1 ? 'class' : 'classes'}</span></span>,
            content: <div className="application-history-details">
              <Table aria-label={'Applied classes for ' + batch.title + ' at ' + applicationTime(batch.appliedAt)}>
                <TableHeader><TableRow><TableHead>Class date & time</TableHead><TableHead>Class</TableHead><TableHead>Lesson plan applied</TableHead><TableHead align="right">Action</TableHead></TableRow></TableHeader>
                <TableBody>{batch.records.map(record => {
                  const state = applicationState(record, classes, applications);
                  return <TableRow key={record.id}>
                    <TableCell description={time(record.startMinutes)}>{classDate(record.date)}</TableCell>
                    <TableCell>{record.classTitle}</TableCell>
                    <TableCell description={state === 'Previous application' ? 'Planning changed since this application' : state === 'Class unavailable' ? 'Class no longer available' : undefined}><LessonPlanSummary plan={appliedPlan(record)} layout="compact" /></TableCell>
                    <TableCell align="right"><Button size="mini" variant="ghost" endIcon={<ArrowUpRight />} disabled={state === 'Class unavailable'} aria-label={'Open current planning for ' + record.classTitle + ' on ' + classDate(record.date) + ' at ' + time(record.startMinutes)} onClick={() => { setOpen(false); onOpenClass(record.eventId); }}>Open class</Button></TableCell>
                  </TableRow>;
                })}</TableBody>
              </Table>
              {batch.unassigned.length > 0 && <p className="application-history-note">Not applied — no eligible class: {batch.unassigned.join(', ')}.</p>}
            </div>,
          }))} />
        </section>)}
      </div>
    </div>
  </Dialog>;
}
