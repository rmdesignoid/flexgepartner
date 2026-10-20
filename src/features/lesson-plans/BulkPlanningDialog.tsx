"use client";
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { CircleCheck, CircleMinus, FileText, Search, X } from 'lucide-react';
import { Badge, Button, Card, Checkbox, DateRangePicker, Dialog, EmptyState, IconButton, IconSlot, Input, Popover } from '@/src/design-system';
import { LessonPlanSummary } from './LessonPlanSummary';
import { CalendarFilterPopover, emptyCalendarFilters } from "../planner/CalendarFilterPopover";
import { matchesCalendarFilters, optionsFromClasses, type CalendarFilters } from "../planner/filter-model";
import { PlannerClassStatuses } from "../planner/status";
import { PlanningApplicationFeedback } from "./PlanningApplicationFeedback";
import { useSimulatedApplication } from "./useSimulatedApplication";
import type { LessonPlan } from './data';
import { classFingerprint, currentPlanLabel, planningClock, snapshotForPlan, unavailableReason, type Application, type ApplicationRequest, type ApplicationResult, type PlannerClass } from './bulk-planning';
import './bulk-planning.css';

export type BulkPlanningProps = {
  onViewPlanner?: (classId: string) => void;
  onApplySequence: (assignments: import("./bulk-planning").SequenceAssignment[]) => ApplicationResult[];
  classes: PlannerClass[];
  applications: Application[];
  onApply: (plan: LessonPlan, requests: ApplicationRequest[]) => ApplicationResult[];
  onOpenClass: (id: string) => void;
};
const localDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const formatDate = (date: string) => date ? new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Unavailable';
const time = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export function BulkPlanningDialog({ plan, trigger, history = false, classes, applications, onApply, onOpenClass, onViewPlanner }: BulkPlanningProps & { plan: LessonPlan; trigger: ReactElement; history?: boolean }) {
  const [open, setOpen] = useState(false);
  const [periodAnchor, setPeriodAnchor] = useState(() => new Date(planningClock().date + "T00:00:00"));
  const [step, setStep] = useState<'select' | 'history'>(history ? 'history' : 'select');
  const destinationsRef = useRef<HTMLElement>(null);
  useEffect(() => { if (destinationsRef.current) destinationsRef.current.scrollTop = 0; }, [step]);
  const [selected, setSelected] = useState<ApplicationRequest[]>([]);
  const [query, setQuery] = useState('');
  const [from, setFrom] = useState('');
  const [until, setUntil] = useState('');
  const [filters, setFilters] = useState<CalendarFilters>(emptyCalendarFilters);
  const [selectionOpen, setSelectionOpen] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const selectionContentRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);
  const [confirmation, setConfirmation] = useState<{ classes: number; firstClassId: string } | null>(null);
  const completedResults = useRef<ApplicationResult[]>([]);
  const [error, setError] = useState("");
  const applyButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (error) applyButtonRef.current?.focus(); }, [error]);
  const { isApplying, progress, start, isRunning } = useSimulatedApplication();
  const applyRef = useRef(onApply);
  useEffect(() => { applyRef.current = onApply; }, [onApply]);
  useEffect(() => {
    setSelected(current => {
      const available = current.filter(request => classes.some(item => item.id === request.id));
      return available.length === current.length ? current : available;
    });
  }, [classes]);
  const selectedIds = new Set(selected.map(request => request.id));
  const chronological = (a: PlannerClass, b: PlannerClass) => a.date.localeCompare(b.date) || a.startMinutes - b.startMinutes || a.id.localeCompare(b.id);
  const selectedClasses = classes.filter(item => selectedIds.has(item.id)).sort(chronological);
  const visible = classes.filter(item => (!from || item.date >= from) && (!until || item.date <= until) && item.title.toLowerCase().includes(query.trim().toLowerCase()) && matchesCalendarFilters(item, filters)).sort(chronological);
  const records = applications.filter(item => item.snapshot.sourceId === plan.id).slice().reverse();
  const preview = snapshotForPlan(plan);
  function choose(item: PlannerClass, checked: boolean) {
    if (!checked && selected.length === 1) setSelectionOpen(false);
    setSelected(current => checked ? [...current.filter(request => request.id !== item.id), { id: item.id, fingerprint: classFingerprint(item) }] : current.filter(request => request.id !== item.id));
  }
  function keepSelectionOpen() { clearTimeout(hoverTimer.current); }
  function closeSelectionLater() {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      if (!selectionContentRef.current?.contains(document.activeElement)) setSelectionOpen(false);
    }, 200);
  }
  function clearSelection() {
    clearTimeout(hoverTimer.current);
    setSelectionOpen(false);
    setSelected([]);
    searchRef.current?.focus();
  }
  function changeOpen(next: boolean) {
    if (isRunning()) return;
    setOpen(next);
    if (next) {
      const current = new Date(); const today = new Date(`${planningClock(current).date}T00:00:00`); const end = new Date(today); end.setDate(end.getDate() + 30);
      setPeriodAnchor(today); setFrom(localDate(today)); setUntil(localDate(end)); setQuery(''); setFilters(emptyCalendarFilters);
      setSelected([]); setConfirmation(null); completedResults.current = []; setError(""); setSelectionOpen(false); setStep(history ? 'history' : 'select');
    }
  }
  function openClass(id: string) { setOpen(false); onOpenClass(id); }
  function apply() {
    if (isRunning() || !selected.length) return;
    setError("");
    const requests = selected.map(request => ({ ...request }));
    start(() => {
      try {
        const nextResults = applyRef.current(plan, requests);
        const successes = nextResults.filter(result => result.success);
        completedResults.current = [...new Map([...completedResults.current, ...successes].map(result => [result.id, result])).values()];
        const failure = nextResults.find(result => !result.success);
        if (failure || nextResults.length !== requests.length || !nextResults.length) {
          const successIds = new Set(successes.map(result => result.id));
          setSelected(current => current.filter(request => !successIds.has(request.id)));
          setError((successes.length ? successes.length + " of " + requests.length + " classes updated. " : "") + (failure?.message || "Could not apply the lesson plan. Review your selection and try again."));
          return;
        }
        const completed = completedResults.current;
        setConfirmation({ classes: completed.length, firstClassId: [...completed].sort((a, b) => a.date.localeCompare(b.date))[0].id });
      } catch { setError("Could not apply the lesson plan. Please try again."); }
    });
  }
  function classRow(item: PlannerClass) {
    const isSelected = selectedIds.has(item.id);
    const reason = unavailableReason(item, plan);
    const Row = reason ? 'div' : 'label';
    const alreadyApplied = reason === 'This version is already applied.';
    return <Row aria-disabled={reason ? true : undefined} className={`bulk-class bulk-class--compact ${reason ? 'is-unavailable' : isSelected ? 'is-selected' : ''}`} key={item.id}>
      {reason ? <span className="bulk-class-unavailable-icon" aria-hidden="true">{alreadyApplied ? <CircleCheck size={16} /> : <CircleMinus size={16} />}</span> : <Checkbox aria-label={`Select ${item.title} on ${item.date} at ${time(item.startMinutes)}`} checked={isSelected} onCheckedChange={checked => choose(item, checked === true)} />}
      <div>
        <div className="bulk-class-overview"><strong title={item.title}>{item.title}</strong></div>
        <p className="bulk-class-meta" title={`${formatDate(item.date)} · ${time(item.startMinutes)}–${time(item.startMinutes + item.duration)} · ${currentPlanLabel(item)}`}><span>{formatDate(item.date)} · {time(item.startMinutes)}–{time(item.startMinutes + item.duration)}</span><span aria-hidden="true"> · </span><span title={alreadyApplied ? 'This lesson plan is already applied to this class.' : undefined}>{currentPlanLabel(item)}</span></p>
        {reason && !alreadyApplied && <small className="bulk-class-unavailable-reason">Unavailable · {reason}</small>}
      </div>
      <PlannerClassStatuses className="bulk-class-statuses" classStatus={item.classStatus} planningStatus={item.status} />
    </Row>;
  }
  const selectionBadge = (selected.length > 0 && <Badge tone="info" onPointerEnter={event => { if (event.pointerType !== 'touch') { keepSelectionOpen(); setSelectionOpen(true); } }} onPointerLeave={closeSelectionLater}>
              <Popover label="Selected classes" className="bulk-selection-overlay" align="start" side="top" open={selectionOpen} onOpenChange={next => { keepSelectionOpen(); setSelectionOpen(next); }} onOpenAutoFocus={event => event.preventDefault()} trigger={<Button variant="ghost" size="mini" aria-label={`View ${selected.length} selected classes`}>{selected.length} selected</Button>}>
                <div ref={selectionContentRef} className="bulk-selection-popover" onPointerEnter={keepSelectionOpen} onPointerLeave={closeSelectionLater}>
                  <div className="bulk-selection-popover-heading"><strong>Selected classes ({selected.length})</strong><Button className="bulk-selection-popover-clear" variant="ghost" size="mini" onClick={clearSelection}>Clear selection</Button></div>
                  <ul className="bulk-selection-popover-list">{selectedClasses.map(item => <li key={item.id}><strong>{item.title}</strong><span>{formatDate(item.date)} · {time(item.startMinutes)}–{time(item.startMinutes + item.duration)}</span></li>)}</ul>
                </div>
              </Popover>
              <IconButton variant="ghost" size="mini" label="Clear selected classes" title="Clear selection" icon={<X />} onClick={clearSelection} />
            </Badge>);
  const footer = isApplying || confirmation ? undefined : <>
    {step === 'select' && <div className="bulk-planning-footer"><div className="bulk-footer-selection">{selectionBadge}</div><div className="bulk-footer-actions">
      <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      <Button ref={applyButtonRef} disabled={!selected.length} onClick={apply}>{selected.length ? "Apply to " + selected.length + (selected.length === 1 ? " class" : " classes") : "Apply to classes"}</Button>
    </div></div>}
    {step === 'history' && <Button onClick={() => setOpen(false)}>Done</Button>}
  </>;
  return <Dialog open={open} onOpenChange={changeOpen} trigger={trigger} className="bulk-planning-dialog" size="wide" layout="workspace" hideHeader={isApplying || Boolean(confirmation)} dismissible={!isApplying} title={isApplying ? 'Applying lesson plan' : confirmation ? 'Lesson plan applied' : step === 'history' ? 'Lesson plan applications' : 'Apply lesson plan to classes'} description={isApplying ? 'Preparing the lesson plan for the selected classes.' : confirmation ? 'Your lesson plan is ready in the Planner.' : step === 'history' ? 'See which classes received this lesson plan and open their planning details.' : 'Select classes from your Planner and apply this lesson plan to them.'} footer={footer}>
    {isApplying || confirmation ? <PlanningApplicationFeedback isApplying={isApplying} progress={progress} applyingTitle="Applying lesson plan" applyingDescription="Preparing the lesson plan for the selected classes." successTitle="Lesson plan applied" successMessage={confirmation ? plan.title + " was applied to " + confirmation.classes + (confirmation.classes === 1 ? " class." : " classes.") : ""} onDone={() => setOpen(false)} onViewPlanner={confirmation && onViewPlanner ? () => { setOpen(false); onViewPlanner(confirmation.firstClassId); } : undefined} /> :
    <div className="bulk-layout" data-step={step}>
      <aside className="bulk-preview" aria-label="Lesson plan details" tabIndex={0}>
        <Card>
          <div className="bulk-preview-content">
            <LessonPlanSummary plan={plan} layout="preview" showStatus />
            <section><h4>Resources ({preview.resourceTitles.length})</h4>{preview.resourceTitles.length ? <ul className="bulk-resource-list" aria-label="Lesson plan resources">{preview.resourceTitles.map(resource => <li key={resource}><span className="bulk-resource-icon" aria-hidden="true"><IconSlot size={16}><FileText /></IconSlot></span><span>{resource}</span></li>)}</ul> : <p>No resources added.</p>}</section>
            <section><h4>Procedures</h4><p>{preview.procedures || 'No procedures added.'}</p></section>
          </div>
        </Card>
      </aside>
      <section ref={destinationsRef} className={`bulk-destinations${step === 'select' ? ' bulk-destinations--selection' : ''}`} aria-label="Destination classes">
        {step === 'select' && <>
          <div className="bulk-list-toolbar">
          <div className="bulk-filter-bar">
            <Input ref={searchRef} aria-label="Search classes" placeholder="Search student or group" startIcon={<Search />} value={query} onChange={event => setQuery(event.target.value)} />
            <div className="bulk-period"><DateRangePicker label="Class period" value={{ from: from ? new Date(`${from}T12:00:00`) : undefined, to: until ? new Date(`${until}T12:00:00`) : undefined }} onValueChange={range => { setFrom(range?.from ? localDate(range.from) : ''); setUntil(range?.to ? localDate(range.to) : ''); }} presets={[7, 30, 90].map(days => { const start = new Date(periodAnchor); start.setHours(12, 0, 0, 0); const end = new Date(start); end.setDate(end.getDate() + days); return { label: `Next ${days} days`, value: { from: start, to: end } }; })} /></div>
            <CalendarFilterPopover filters={filters} onApply={setFilters} options={optionsFromClasses(classes)} />
          </div>
          </div>
          <h4 className="bulk-available-heading">Available classes</h4>
          {error && <p className="bulk-application-error" role="alert">{error}</p>}
          <div className="bulk-available-classes" role="region" aria-label="Filtered classes">
            {!visible.length ? <EmptyState title="No classes found" description="Change the date range or filters. Use the selection badge to review selected classes." /> : <div className="bulk-class-list bulk-class-list--compact">{visible.map(item => classRow(item))}</div>}
          </div>
        </>}
        {step === 'history' && <><h3>Application history</h3><p>One record per class and applied version. Applied does not mean taught.</p>{!records.length && <EmptyState title="No applications yet" />}{records.map(record => { const item = classes.find(candidate => candidate.id === record.eventId); return <article className="bulk-class" key={record.id}><div><strong>{item?.title ?? record.classTitle}</strong><p>{formatDate(item?.date ?? record.date)} · {time(item?.startMinutes ?? record.startMinutes)}</p><small>Version {formatDate(record.snapshot.sourceVersion)} · Applied {new Date(record.appliedAt).toLocaleString('en-US')} · Browser test</small><div className="bulk-tags"><Badge tone="success">Applied</Badge>{item?.planId !== record.snapshot.id && <Badge>Previous application</Badge>}</div></div><Button size="small" variant="outline" disabled={!item} onClick={() => openClass(record.eventId)}>Open in Planner</Button></article>; })}</>}
      </section>
    </div>}
  </Dialog>;
}
