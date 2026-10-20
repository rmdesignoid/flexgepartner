"use client";
import { useEffect, useId, useRef, useState, type ReactElement } from "react";
import { CalendarRange, Search, X } from "lucide-react";
import { Accordion, Badge, Button, Card, Checkbox, DateRangePicker, Dialog, EmptyState, IconButton, Input, Popover, Stepper } from "@/src/design-system";
import type { BulkPlanningProps } from "./BulkPlanningDialog";
import type { Sequence } from "./sequence-data";
import { SequenceThumbnail } from "./SequenceThumbnail";
import { distributeSequence, filterSequenceClasses, recurringSeries, sequenceAssignments } from "./sequence-planning";
import { currentPlanLabel, planningClock } from "./bulk-planning";
import { PlannerClassStatuses } from "../planner/status";
import { CalendarFilterPopover, emptyCalendarFilters } from "../planner/CalendarFilterPopover";
import { optionsFromClasses, type CalendarFilters } from "../planner/filter-model";
import { PlanningApplicationFeedback } from "./PlanningApplicationFeedback";
import { useSimulatedApplication } from "./useSimulatedApplication";
import "./bulk-planning.css";
import "./sequence-planning.css";

const dateLabel = (date: string) => new Date(date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const skippedClassesLabel = (count: number) => `${count} ${count === 1 ? "class" : "classes"} skipped`;
const classSelectionHelp = "Checked classes receive a lesson plan. Uncheck a date to use the next available class.";
const clockLabel = (minutes: number) => String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
const localDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function SequenceClassRow({ row, thumbnail, groupTitle, onIgnoredChange }: { thumbnail?: string; row: ReturnType<typeof distributeSequence>[number]; groupTitle: string; onIgnoredChange: (id: string, checked: boolean) => void }) {
  const helpId = useId();
  const statuses = <PlannerClassStatuses className="sequence-occurrence-statuses" classStatus={row.item.classStatus} planningStatus={row.item.status} />;
  return <li className={`sequence-occurrence${row.outside ? " is-outside" : row.skipped ? " is-ignored" : ""}`} aria-disabled={row.outside || row.blocked || undefined}>
    <Card tone={row.skipped ? "muted" : "default"}><div className="sequence-occurrence-content">
      <div className="sequence-occurrence-header">
        <div className="sequence-occurrence-choice"><span className="sequence-class-checkbox" title={classSelectionHelp}><Checkbox checked={!row.skipped && !row.blocked && !row.outside} disabled={row.blocked || row.outside} aria-describedby={helpId} aria-label={"Include class on " + row.item.date + " at " + clockLabel(row.item.startMinutes) + " for " + groupTitle} onCheckedChange={checked => onIgnoredChange(row.item.id, checked !== true)} /><span id={helpId} className="ds-visually-hidden">{classSelectionHelp}</span></span><div className="sequence-occurrence-class"><div className="sequence-occurrence-schedule"><strong>{dateLabel(row.item.date)}</strong><span>{clockLabel(row.item.startMinutes)}–{clockLabel(row.item.startMinutes + row.item.duration)}</span></div>{statuses}</div></div>
      </div>
      {row.plan ? <div className="sequence-occurrence-plan">
        {thumbnail && <img src={"/lesson-plans/" + thumbnail} alt="" width={56} height={40} />}
        <div className="sequence-occurrence-plan-copy"><p className="sequence-occurrence-plan-title">{row.position}. {row.plan.title}</p>{row.alreadyApplied && <Badge tone="success">Already applied</Badge>}</div>
      </div> : row.outside || (row.reason && !row.skipped) ? <div className="sequence-occurrence-detail">
        {row.outside && <Badge>Outside sequence</Badge>}
        {!row.skipped && <p>{row.outside ? currentPlanLabel(row.item) + " · No changes" : row.reason}</p>}
      </div> : null}
      {row.replacement && <small className="sequence-warning">Will replace: {currentPlanLabel(row.item)}</small>}
    </div></Card>
  </li>;
}

export function SequencePlanningDialog({ sequence, trigger, classes, onApplySequence, onViewPlanner }: BulkPlanningProps & { sequence: Sequence; trigger: ReactElement }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'select' | 'distribute'>('select');
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const destinationsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    stepHeadingRef.current?.focus();
    if (destinationsRef.current) destinationsRef.current.scrollTop = 0;
  }, [step]);
  const [now, setNow] = useState(() => new Date());
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [until, setUntil] = useState("");
  const [filters, setFilters] = useState<CalendarFilters>(emptyCalendarFilters);
  const periodAnchor = new Date(planningClock(now).date + "T00:00:00");
  const [selected, setSelected] = useState<string[]>([]);
  const [selectionOpen, setSelectionOpen] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const selectionContentRef = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);
  const recurrenceCountRef = useRef<HTMLSpanElement>(null);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [ignored, setIgnored] = useState<Set<string>>(() => new Set());
  const [confirmation, setConfirmation] = useState<{ classes: number; recurrences: number; firstClassId: string; unassigned: number } | null>(null);
  const applyButtonRef = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState("");
  useEffect(() => { if (error) applyButtonRef.current?.focus(); }, [error]);
  const { isApplying, progress, start, isRunning } = useSimulatedApplication();
  const applySequenceRef = useRef(onApplySequence);
  useEffect(() => { applySequenceRef.current = onApplySequence; }, [onApplySequence]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, [open]);
  const allGroups = recurringSeries(classes);
  const groups = recurringSeries(filterSequenceClasses(classes, { from, until, filters, hideCanceled: false })).map(group => {
    const rows = distributeSequence(group.classes, sequence.plans, ignored);
    const assigned = rows.filter(row => row.plan).length;
    return { ...group, rows, activeRows: rows.filter(row => !row.outside), outsideRows: rows.filter(row => row.outside), assigned, missing: sequence.plans.length - assigned, assignments: sequenceAssignments(rows) };
  });
  const chosen = groups.filter(group => selected.includes(group.id));
  const assignments = chosen.flatMap(group => group.assignments);
  const unassignedCount = chosen.reduce((count, group) => count + group.missing, 0);
  const visible = groups.filter(group => group.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const selectedIgnored = chosen.flatMap(group => group.rows).filter(row => row.skipped).length;
  const selectedOutside = chosen.reduce((count, group) => count + group.outsideRows.length, 0);
  const selectionSummary = `${chosen.length} ${chosen.length === 1 ? "recurrence" : "recurrences"} · ${assignments.length} classes to update · ${skippedClassesLabel(selectedIgnored)} · ${selectedOutside} outside application`;
  function changeOpen(next: boolean) {
    if (isRunning()) return;
    setOpen(next);
    if (next) {
      const current = new Date();
      const today = new Date(planningClock(current).date + "T00:00:00");
      const end = new Date(today); end.setDate(end.getDate() + 30);
      setFrom(localDate(today)); setUntil(localDate(end)); setFilters(emptyCalendarFilters);
      setStep('select'); setNow(current); setQuery(""); setSelected([]); setSelectionOpen(false); setIgnored(new Set()); setConfirmation(null); setError("");
      setExpanded([]);
    }
  }
  function keepSelectionOpen() { clearTimeout(hoverTimer.current); }
  function closeSelectionLater() {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      if (!selectionContentRef.current?.contains(document.activeElement)) setSelectionOpen(false);
    }, 200);
  }
  function resetSelection() { keepSelectionOpen(); setSelected([]); setSelectionOpen(false); setStep('select'); setError(''); }
  function clearSelection() { resetSelection(); recurrenceCountRef.current?.focus(); }
  function changeIgnored(id: string, checked: boolean) {
    setError('');
    setIgnored(current => { const next = new Set(current); if (checked) next.add(id); else next.delete(id); return next; });
  }
  function continueToDistribution() {
    if (!chosen.length) return;
    setExpanded(chosen.slice(0, 1).map(group => group.id));
    setSelectionOpen(false); setError(''); setStep('distribute');
  }
  function backToSelection() { setSelectionOpen(false); setError(''); setStep('select'); }
  function apply() {
    if (step !== 'distribute' || isRunning() || !assignments.length) return;
    setError("");
    const recurrenceCount = chosen.filter(group => group.assignments.length > 0).length;
    const unassigned = unassignedCount;
    start(() => {
      try {
        const nextResults = applySequenceRef.current(assignments);
        const failure = nextResults.find(result => !result.success);
        if (failure || nextResults.length !== assignments.length || !nextResults.length) {
          setError(failure?.message || "Could not apply the sequence. Review your selection and try again.");
          return;
        }
        setConfirmation({ classes: nextResults.length, recurrences: recurrenceCount, firstClassId: [...nextResults].sort((a, b) => a.date.localeCompare(b.date))[0].id, unassigned });
      } catch { setError("Could not apply the sequence. Please try again."); }
    });
  }
  const selectionBadge = (chosen.length > 0 && <Badge tone="info" onPointerEnter={event => { if (event.pointerType !== "touch") { keepSelectionOpen(); setSelectionOpen(true); } }} onPointerLeave={closeSelectionLater}>
                <Popover label={`Selected classes for ${sequence.title}`} className="bulk-selection-overlay sequence-selection-overlay" align="start" side="top" open={selectionOpen} onOpenChange={next => { keepSelectionOpen(); setSelectionOpen(next); }} onOpenAutoFocus={event => event.preventDefault()} trigger={<Button variant="ghost" size="mini" aria-label={step === 'select' ? `View ${chosen.length} selected recurrences` : `View selection: ${selectionSummary}`}>{chosen.length} {chosen.length === 1 ? "recurrence" : "recurrences"}{step === 'distribute' ? ` · ${assignments.length} ${assignments.length === 1 ? 'class' : 'classes'}` : ''}</Button>}>
                  <div ref={selectionContentRef} className="bulk-selection-popover" onPointerEnter={keepSelectionOpen} onPointerLeave={closeSelectionLater}>
                    <div className="bulk-selection-popover-heading">
                      <div className="sequence-selection-identity">
                        {sequence.thumbnails[0] && <img src={`/lesson-plans/${sequence.thumbnails[0]}`} alt="" width={40} height={32} />}
                        <div><strong>{sequence.title}</strong><span>{sequence.plans.length} {sequence.plans.length === 1 ? "lesson plan" : "lesson plans"} · {chosen.length} {chosen.length === 1 ? "recurrence" : "recurrences"}</span></div>
                      </div>
                      <Button className="bulk-selection-popover-clear" variant="ghost" size="mini" onClick={clearSelection}>Clear selection</Button>
                    </div>
                    <div className="sequence-selection-groups">{chosen.map(group => {
                      const rows = group.rows.filter(row => row.plan);
                      return <section className="sequence-selection-group" key={group.id} aria-label={group.title}>
                        <h4>{group.title}</h4>
                        {step === 'select' ? <p>{group.classes.length} classes in period</p> : <><ol className="sequence-selection-classes" aria-label={`Lesson plans for ${group.title}`}>{rows.map(row => <li key={row.item.id}>
                          <strong>{row.position}. {row.plan!.title}</strong>
                          <span>{dateLabel(row.item.date)} · {clockLabel(row.item.startMinutes)}–{clockLabel(row.item.startMinutes + row.item.duration)}{row.alreadyApplied ? " · Already applied" : ""}</span>
                        </li>)}</ol>
                        {group.missing > 0 && <p className="sequence-warning">{group.missing} lesson {group.missing === 1 ? "plan will" : "plans will"} remain unassigned.</p>}</>}
                      </section>;
                    })}</div>
                  </div>
                </Popover>
                <IconButton size="mini" variant="ghost" label="Clear selected recurrences" title="Clear selection" icon={<X />} onClick={clearSelection} />
              </Badge>);
  return <Dialog open={open} onOpenChange={changeOpen} trigger={trigger} size="wide" layout="workspace" hideHeader={isApplying || Boolean(confirmation)} dismissible={!isApplying} title={isApplying ? "Applying sequence" : confirmation ? "Sequence applied" : "Apply sequence to recurring classes"} description={isApplying ? "Preparing lesson plans for the selected classes." : confirmation ? "Lesson plans are ready in your Planner." : step === 'select' ? "Choose the recurrences that will receive this sequence." : "Review the distribution and skip dates before applying the sequence."} footer={!isApplying && !confirmation ? <div className="bulk-planning-footer"><div className="bulk-footer-selection">{selectionBadge}</div><div className="bulk-footer-actions">
    {step === 'select' ? <Button disabled={!chosen.length} onClick={continueToDistribution}>Continue</Button> : <><Button variant="outline" onClick={backToSelection}>Back</Button><Button ref={applyButtonRef} disabled={!assignments.length} onClick={apply}>Apply sequence{assignments.length > 0 ? " to " + assignments.length + (assignments.length === 1 ? " class" : " classes") : ""}</Button></>}
  </div></div> : undefined}>
    {isApplying || confirmation ? <PlanningApplicationFeedback isApplying={isApplying} progress={progress} applyingTitle="Applying sequence" applyingDescription="Preparing lesson plans for the selected classes." successTitle={confirmation?.unassigned ? "Sequence partially applied" : "Sequence applied"} successMessage={confirmation ? sequence.title + " was applied to " + confirmation.classes + (confirmation.classes === 1 ? " class" : " classes") + " across " + confirmation.recurrences + (confirmation.recurrences === 1 ? " recurrence." : " recurrences.") + (confirmation.unassigned ? " " + confirmation.unassigned + (confirmation.unassigned === 1 ? " lesson plan was" : " lesson plans were") + " left unassigned." : "") : ""} onDone={() => setOpen(false)} onViewPlanner={confirmation && onViewPlanner ? () => { setOpen(false); onViewPlanner(confirmation.firstClassId); } : undefined} /> : <div className="sequence-planning-workflow"><Stepper label="Sequence planning progress" value={step} items={[{ value: 'select', label: 'Select recurrences' }, { value: 'distribute', label: 'Distribute lesson plans' }]} /><div className="bulk-layout">
      <aside className="bulk-preview" aria-label="Sequence details" tabIndex={0}><Card><div className="sequence-details">
        <SequenceThumbnail sequence={sequence} layout="preview" />
        <h3>{sequence.title}</h3><p>{sequence.description}</p>
        <div className="sequence-tags"><Badge tone="info">{sequence.plans.length} Lesson Plan{sequence.plans.length === 1 ? "" : "s"}</Badge>{sequence.levels.map(level => <Badge key={level}>{level}</Badge>)}</div>
        <h4>Lesson plan order</h4>
        <ol className="sequence-plan-order" role="list">{sequence.plans.map((plan, index) => <li key={plan.id}>
          <img src={"/lesson-plans/" + plan.thumbnail} alt="" width={56} height={40} />
          <div><h5>{index + 1}. {plan.title}</h5><p>{plan.goal}</p></div>
        </li>)}</ol>
      </div></Card></aside>
      <section ref={destinationsRef} className="sequence-destinations" aria-label={step === 'select' ? 'Recurring classes' : 'Lesson plan distribution'}>
          <div className="sequence-step-heading"><h3 ref={stepHeadingRef} tabIndex={-1}>{step === 'select' ? 'Select recurrences' : 'Distribute lesson plans'}</h3><p>{step === 'select' ? 'Choose one or more students or groups.' : `${classSelectionHelp} ${from && until ? `${dateLabel(from)} – ${dateLabel(until)}.` : ''}`}</p></div>
          {step === 'select' && <><div className="sequence-toolbar bulk-list-toolbar">
            <div className="bulk-filter-bar">
              <Input aria-label="Search recurrences" placeholder="Search student or group" startIcon={<Search />} value={query} onChange={event => setQuery(event.target.value)} />
              <div className="bulk-period"><DateRangePicker label="Class period" value={{ from: from ? new Date(from + "T12:00:00") : undefined, to: until ? new Date(until + "T12:00:00") : undefined }} onValueChange={range => {
                setFrom(range?.from ? localDate(range.from) : "");
                setUntil(range?.to ? localDate(range.to) : "");
                resetSelection();
              }} presets={[7, 30, 90].map(days => { const start = new Date(periodAnchor); start.setHours(12, 0, 0, 0); const end = new Date(start); end.setDate(end.getDate() + days); return { label: `Next ${days} days`, value: { from: start, to: end } }; })} /></div>
              <CalendarFilterPopover filters={filters} onApply={next => { setFilters(next); resetSelection(); }} options={optionsFromClasses(allGroups.flatMap(group => group.classes))} />
            </div>
            <div className="bulk-selection-bar sequence-selection-bar">
              <span className="sequence-recurrence-count" ref={recurrenceCountRef} tabIndex={-1} role="status">{visible.length} {visible.length === 1 ? "recurrence" : "recurrences"}</span>

            </div>
          </div>
          {!visible.length ? <EmptyState title={allGroups.length ? "No matching recurrences" : "No recurring classes"} description={allGroups.length ? "Change the date range, search or planning filters." : "Create recurring classes in the Planner to apply this sequence."} /> : <ul className="sequence-recurrence-options" aria-label="Available recurrences">{visible.map(group => <li key={group.id}><Card><label className="sequence-recurrence-option"><Checkbox aria-label={`Select recurrence ${group.title}`} checked={selected.includes(group.id)} onCheckedChange={checked => setSelected(current => checked === true ? [...current.filter(id => id !== group.id), group.id] : current.filter(id => id !== group.id))} /><span><strong>{group.title}</strong><small>{group.classes.length} {group.classes.length === 1 ? 'class' : 'classes'} in period · {dateLabel(group.classes[0].date)} onwards</small></span></label></Card></li>)}</ul>}</>}
          {step === 'distribute' && <>{!chosen.length ? <EmptyState title="Selected recurrences are no longer available" description="Go back and choose another recurrence." /> : <Accordion value={expanded} onValueChange={setExpanded} items={chosen.map(group => ({
            value: group.id,
            title: <span className="sequence-series-title"><CalendarRange size={18} aria-hidden="true" /><span>{group.title}<small>{group.classes.length} classes in period · {dateLabel(group.classes[0].date)} onwards</small></span><Badge>{group.assigned + "/" + sequence.plans.length + " plans"}</Badge></span>,
            content: <div className="sequence-series-content">
              <p className="sequence-distribution-summary" role="status">{sequence.plans.length} plans · {group.assigned} classes in sequence · {skippedClassesLabel(group.rows.filter(row => row.skipped).length)} · {group.outsideRows.length} outside application{group.rows.some(row => row.alreadyApplied) ? " · " + group.rows.filter(row => row.alreadyApplied).length + " already applied" : ""}{group.rows.some(row => row.blocked) ? " · " + group.rows.filter(row => row.blocked).length + " unavailable" : ""}</p>
              {group.missing > 0 && <p className="sequence-warning" role="status">Partial application: {group.assigned} of {sequence.plans.length} lesson plans assigned. {group.missing} will remain unassigned.</p>}
              <ol className="sequence-distribution" aria-label={"Sequence preview for " + group.title}>{group.activeRows.map(row => <SequenceClassRow key={row.item.id} row={row} thumbnail={sequence.plans.find(plan => plan.id === row.plan?.id)?.thumbnail} groupTitle={group.title} onIgnoredChange={changeIgnored} />)}</ol>
              {group.outsideRows.length > 0 && <Accordion items={[{
                value: "outside",
                title: "Next classes — outside this application (" + group.outsideRows.length + ")",
                content: <ol className="sequence-distribution" aria-label={"Classes outside the sequence for " + group.title}>{group.outsideRows.map(row => <SequenceClassRow key={row.item.id} row={row} thumbnail={sequence.plans.find(plan => plan.id === row.plan?.id)?.thumbnail} groupTitle={group.title} onIgnoredChange={changeIgnored} />)}</ol>
              }]} />}
            </div>
          }))} />}
          {unassignedCount > 0 && <p className="sequence-warning" role="status">Partial application: {unassignedCount} lesson {unassignedCount === 1 ? "plan will" : "plans will"} remain unassigned. You can apply the sequence to the available classes.</p>}
          {chosen.length > 0 && !assignments.length && <p role="status" className="sequence-distribution-summary">No classes to update. All assigned plans are already applied, or no eligible dates remain. Skip an assigned date to use the next available class, or go back to choose other recurrences.</p>}</>}
          {error && <p role="alert">{error}</p>}
      </section>
    </div></div>}
  </Dialog>;
}
