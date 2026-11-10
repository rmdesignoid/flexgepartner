"use client";
import { useEffect, useRef, useState, type ReactElement } from "react";
import { CalendarRange, Info, Search, X } from "lucide-react";
import { Alert, AlertTitle, AlertDescription, Accordion, Badge, Button, Card, Checkbox, Dialog, EmptyState, FormField, IconButton, Input, Popover, Select, Stepper } from "@/src/design-system";
import type { BulkPlanningProps } from "./BulkPlanningDialog";
import type { Sequence } from "./sequence-data";
import { SequenceThumbnail } from "./SequenceThumbnail";
import { recurringSeries, scheduleSequencePlans, sequenceDistributionNotice } from "./sequence-planning";
import { matchesClassSearch } from "./bulk-planning";
import { CalendarFilterPopover, emptyCalendarFilters } from "../planner/CalendarFilterPopover";
import { matchesCalendarFilters, optionsFromClasses, type CalendarFilters } from "../planner/filter-model";
import { PlanningApplicationFeedback } from "./PlanningApplicationFeedback";
import { confirmedClassSummaries, type ApplicationSummaryGroup } from "./application-summary";
import { useSimulatedApplication } from "./useSimulatedApplication";
import "./bulk-planning.css";
import "./sequence-planning.css";

const dateLabel = (date: string) => new Date(date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const classSelectionHelp = "Select the lesson plans to include and choose a starting class for each group or individual. Dates update automatically in sequence order.";
const clockLabel = (minutes: number) => String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");

const classDateLabel = (item: { date: string; startMinutes: number }) => `${dateLabel(item.date)} · ${new Date(item.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" })} · ${clockLabel(item.startMinutes)}`;

function SequencePlanRow({ row, groupTitle, onIncludedChange }: { row: ReturnType<typeof scheduleSequencePlans>["rows"][number]; groupTitle: string; onIncludedChange: (planId: string, included: boolean) => void }) {
  const published = row.plan.status === 'Published';
  return <li><Card density="compact" tone={row.selected ? "default" : "muted"}>
    <label className="sequence-plan-choice">
      <Checkbox checked={row.selected} disabled={!published || row.unavailable} aria-label={"Include lesson plan " + row.plan.title + " for " + groupTitle} onCheckedChange={checked => onIncludedChange(row.plan.id, checked === true)} />
      {row.plan.thumbnail && <img className="sequence-plan-image" src={"/lesson-plans/" + row.plan.thumbnail} width={56} height={40} alt="" />}
      <span className="sequence-plan-copy"><strong>{row.position}. {row.plan.title}</strong><span className="sequence-plan-date">{!published ? "Publish this lesson plan to include it" : row.unavailable ? "No eligible class available" : !row.selected ? "Not included" : row.item ? classDateLabel(row.item) : "No eligible class available"}</span>{row.replacement && row.item && <span className="sequence-plan-replacement">Replaces: {row.item.planTitle ?? 'Custom lesson plan'}</span>}</span>
    </label>
  </Card></li>;
}


export function SequencePlanningDialog({ sequence, trigger, classes, onApplySequence, onViewPlanner, onOpenClass }: BulkPlanningProps & { sequence: Sequence; trigger: ReactElement }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'select' | 'distribute'>('select');
  const distributionHelpRef = useRef<HTMLParagraphElement>(null);
  const recurrenceSearchRef = useRef<HTMLInputElement>(null);
  const destinationsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (step === 'select') recurrenceSearchRef.current?.focus();
    else distributionHelpRef.current?.focus();
    if (destinationsRef.current) destinationsRef.current.scrollTop = 0;
  }, [step]);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<CalendarFilters>(emptyCalendarFilters);
  const [selected, setSelected] = useState<string[]>([]);
  const [selectionOpen, setSelectionOpen] = useState(false);
  useEffect(() => {
    if (!selectionOpen) return;
    // Handle the top overlay before the two Radix layer versions receive Escape.
    const dismissSummary = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault(); event.stopImmediatePropagation(); setSelectionOpen(false);
    };
    window.addEventListener('keydown', dismissSummary, true);
    return () => window.removeEventListener('keydown', dismissSummary, true);
  }, [selectionOpen]);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const selectionContentRef = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);
  const recurrenceCountRef = useRef<HTMLSpanElement>(null);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [excludedPlans, setExcludedPlans] = useState<Record<string, string[]>>({});
  const [startClasses, setStartClasses] = useState<Record<string, string>>({});
  const [confirmation, setConfirmation] = useState<{ classes: number; recurrences: number; firstClassId: string; unassigned: number; groups: ApplicationSummaryGroup[] } | null>(null);
  const applyButtonRef = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState("");
  useEffect(() => { if (error) applyButtonRef.current?.focus(); }, [error]);
  const { isApplying, progress, start, isRunning } = useSimulatedApplication();
  const applySequenceRef = useRef(onApplySequence);
  useEffect(() => { applySequenceRef.current = onApplySequence; }, [onApplySequence]);

  const allGroups = recurringSeries(classes);
  const groups = recurringSeries(classes.filter(item => matchesCalendarFilters(item, filters))).map(group => {
    return { ...group, ...scheduleSequencePlans(group.classes, sequence.plans, new Set(excludedPlans[group.id] ?? []), startClasses[group.id]) };
  });
  const chosen = groups.filter(group => selected.includes(group.id));
  const assignments = chosen.flatMap(group => group.assignments);
  const unassignedCount = chosen.reduce((count, group) => count + group.missing, 0);
  const visible = groups.filter(group => group.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()) || group.classes.some(item => matchesClassSearch(item, query)));
  const hasInvalidStart = chosen.some(group => group.requestedCount > 0 && !group.validStart);
  const selectionSummary = `${chosen.length} selected · ${assignments.length} ${assignments.length === 1 ? "class" : "classes"} to update · ${unassignedCount} lesson ${unassignedCount === 1 ? "plan" : "plans"} without a class`;

  function changeOpen(next: boolean) {
    if (isRunning()) return;
    if (!next && selectionOpen) { setSelectionOpen(false); return; }
    setOpen(next);
    if (next) {
      setFilters(emptyCalendarFilters);
      setStep('select'); setQuery(""); setSelected([]); setSelectionOpen(false); setExcludedPlans({}); setStartClasses({}); setConfirmation(null); setError("");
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
  function changeIncluded(groupId: string, planId: string, included: boolean) {
    setError('');
    setExcludedPlans(current => ({ ...current, [groupId]: included ? (current[groupId] ?? []).filter(id => id !== planId) : [...new Set([...(current[groupId] ?? []), planId])] }));
  }
  function changeStart(groupId: string, classId: string) {
    setError('');
    setStartClasses(current => ({ ...current, [groupId]: classId }));
  }
  function continueToDistribution() {
    if (!chosen.length) return;
    setExpanded([]);
    setSelectionOpen(false); setError(''); setStep('distribute');
  }
  function backToSelection() { setSelectionOpen(false); setError(''); setStep('select'); }
  function apply() {
    if (step !== 'distribute' || isRunning() || !assignments.length || hasInvalidStart) return;
    setError("");
    const recurrenceCount = chosen.filter(group => group.assignments.length > 0).length;
    const unassigned = unassignedCount;
    start(() => {
      try {
        const nextResults = applySequenceRef.current(assignments, { kind: "sequence", sourceId: sequence.id, title: sequence.title, unassigned: chosen.flatMap(group => group.rows.filter(row => row.unavailable).map(row => `${group.title}: ${row.plan.title}`)) });
        const failure = nextResults.find(result => !result.success);
        if (failure || nextResults.length !== assignments.length || !nextResults.length) {
          setError(failure?.message || "Could not apply the sequence. Review your selection and try again.");
          return;
        }
        const savedClasses = confirmedClassSummaries(classes, assignments, nextResults);
        const resultGroups = chosen.map(group => ({
          id: group.id, title: group.title,
          classes: savedClasses.filter(item => group.classes.some(candidate => candidate.id === item.id)),
          unassigned: group.rows.filter(row => row.unavailable).map(row => row.plan.title),
        })).filter(group => group.classes.length || group.unassigned.length)
          .sort((a, b) => (a.classes[0]?.date ?? '9999').localeCompare(b.classes[0]?.date ?? '9999') || (a.classes[0]?.startMinutes ?? 0) - (b.classes[0]?.startMinutes ?? 0));
        setConfirmation({ classes: savedClasses.length, recurrences: recurrenceCount, firstClassId: savedClasses[0].id, unassigned, groups: resultGroups });
      } catch { setError("Could not apply the sequence. Please try again."); }
    });
  }
  const selectionBadge = (chosen.length > 0 && <Badge tone="info" onPointerEnter={keepSelectionOpen} onPointerLeave={closeSelectionLater}>
                <Popover label={`Selected classes for ${sequence.title}`} className="bulk-selection-overlay sequence-selection-overlay" align="end" side="bottom" open={selectionOpen} onOpenChange={next => { keepSelectionOpen(); setSelectionOpen(next); }} onOpenAutoFocus={event => event.preventDefault()} trigger={<Button variant="ghost" size="mini" aria-label={step === 'select' ? `View ${chosen.length} selected groups or individuals` : `View selection: ${selectionSummary}`}>{chosen.length} selected{step === 'distribute' ? ` · ${assignments.length} ${assignments.length === 1 ? 'class' : 'classes'}` : ''}</Button>}>
                  <div ref={selectionContentRef} className="bulk-selection-popover" onPointerEnter={keepSelectionOpen} onPointerLeave={closeSelectionLater}>
                    <div className="bulk-selection-popover-heading">
                      <div className="sequence-selection-identity">
                        {sequence.thumbnails[0] && <img src={`/lesson-plans/${sequence.thumbnails[0]}`} alt="" width={40} height={32} />}
                        <div><strong>{sequence.title}</strong><span>{sequence.plans.length} {sequence.plans.length === 1 ? "lesson plan" : "lesson plans"} · {chosen.length} selected</span></div>
                      </div>
                      <Button className="bulk-selection-popover-clear" variant="ghost" size="mini" onClick={clearSelection}>Clear selection</Button>
                    </div>
                    <div className="sequence-selection-groups">{chosen.map(group => {
                      const rows = group.rows.filter(row => row.selected && row.item);
                      return <section className="sequence-selection-group" key={group.id} aria-label={group.title}>
                        <h4><span>{group.title}</span>{step === 'select' && <span className="sequence-selection-class-count">{group.classes.length} {group.classes.length === 1 ? "class" : "classes"}</span>}</h4>
                        {step !== 'select' && <><ol className="sequence-selection-classes" aria-label={`Lesson plans for ${group.title}`}>{rows.map(row => <li key={row.plan.id}>
                          <strong>{row.position}. {row.plan.title}</strong>
                          <span>{classDateLabel(row.item!)}</span>
                        </li>)}</ol>
                        {group.missing > 0 && <p className="sequence-warning">{group.missing} lesson {group.missing === 1 ? "plan will" : "plans will"} remain unassigned.</p>}</>}
                      </section>;
                    })}</div>
                  </div>
                </Popover>
                <IconButton size="mini" variant="ghost" label="Clear selected groups or individuals" title="Clear selection" icon={<X />} onClick={clearSelection} />
              </Badge>);
  return <Dialog open={open} onOpenChange={changeOpen} trigger={trigger} size="wide" layout="workspace" bodyPadding={isApplying || confirmation ? "default" : "none"} hideHeader={isApplying || Boolean(confirmation)} dismissible={!isApplying} title={isApplying ? "Applying sequence" : confirmation ? "Sequence applied" : "Apply lesson plan sequence"} description={isApplying ? "Preparing lesson plans for the selected classes." : confirmation ? "Lesson plans are ready in your Planner." : step === 'select' ? "Choose groups or individuals with recurring classes. You’ll choose a starting class for each selection in the next step." : "Choose the lesson plans and starting class for each selected group or individual."} footer={!isApplying && !confirmation ? <div className="bulk-planning-footer"><div className="bulk-footer-actions">
    {step === 'select' ? <Button disabled={!chosen.length} onClick={continueToDistribution}>Continue</Button> : <><Button variant="outline" onClick={backToSelection}>Back</Button><Button ref={applyButtonRef} disabled={!assignments.length || hasInvalidStart} onClick={apply}>Apply sequence{assignments.length > 0 ? " to " + assignments.length + (assignments.length === 1 ? " class" : " classes") : ""}</Button></>}
  </div></div> : undefined}>
    {isApplying || confirmation ? <PlanningApplicationFeedback isApplying={isApplying} progress={progress} applyingTitle="Applying sequence" applyingDescription="Preparing lesson plans for the selected classes." groups={confirmation?.groups} onOpenClass={onOpenClass ? id => { setOpen(false); onOpenClass(id); } : undefined} successTitle={confirmation?.unassigned ? "Sequence partially applied" : "Sequence applied"} successMessage={confirmation ? sequence.title + " was applied to " + confirmation.classes + (confirmation.classes === 1 ? " class" : " classes") + " across " + confirmation.recurrences + " selected groups or individuals." + (confirmation.unassigned ? " " + confirmation.unassigned + (confirmation.unassigned === 1 ? " lesson plan was" : " lesson plans were") + " left unassigned." : "") : ""} onDone={() => setOpen(false)} onViewPlanner={confirmation && onViewPlanner ? () => { setOpen(false); onViewPlanner(confirmation.groups.flatMap(group => group.classes.map(item => item.id)), sequence.title, confirmation.groups.flatMap(group => group.unassigned.map(title => `${group.title}: ${title}`))); } : undefined} /> : <div className="sequence-planning-workflow"><div className="bulk-layout">
      <section ref={destinationsRef} className="sequence-destinations" aria-label={step === 'select' ? 'Groups and individuals' : 'Lesson plan distribution'}>
          <Stepper label="Sequence planning progress" value={step} items={[{ value: 'select', label: 'Select groups or individuals' }, { value: 'distribute', label: 'Distribute lesson plans' }]} />
          {step === 'distribute' && <div className="sequence-step-heading"><p ref={distributionHelpRef} tabIndex={-1}>{classSelectionHelp}</p></div>}
          {step === 'select' && <><div className="sequence-toolbar bulk-list-toolbar">
            <h3 className="sequence-target-heading">Groups and individuals</h3>
            <div className="bulk-filter-bar">
              <Input ref={recurrenceSearchRef} aria-label="Search by group or individual name" placeholder="Search by group or individual name" startIcon={<Search />} value={query} onChange={event => setQuery(event.target.value)} />
              <CalendarFilterPopover filters={filters} onApply={next => { setFilters(next); resetSelection(); }} options={optionsFromClasses(allGroups.flatMap(group => group.classes))} />
            </div>
            <div className="bulk-list-summary">
              <span className="sequence-recurrence-count" ref={recurrenceCountRef} tabIndex={-1} role="status">{`${visible.length} available`}</span>{selectionBadge}

            </div>
          </div>
          {!visible.length ? <EmptyState title={allGroups.length ? "No matching groups or individuals" : "No groups or individuals with recurring classes found"} description={allGroups.length ? "Change the search or planning filters." : "Create recurring classes in the Planner to apply this sequence."} /> : <ul className="sequence-recurrence-options" aria-label="Available groups and individuals">{visible.map(group => <li key={group.id}><Card><label className="sequence-recurrence-option"><Checkbox aria-label={`Select ${group.title}`} checked={selected.includes(group.id)} onCheckedChange={checked => setSelected(current => checked === true ? [...current.filter(id => id !== group.id), group.id] : current.filter(id => id !== group.id))} /><span><strong className="sequence-recurrence-name" title={group.title}>{group.title}</strong><strong className="sequence-recurrence-count">{group.classes.length} {group.classes.length === 1 ? 'recurring class' : 'recurring classes'}</strong><small>· From {dateLabel(group.classes[0].date)}</small></span></label></Card></li>)}</ul>}</>}
          {step === 'distribute' && <><div className="bulk-list-summary"><span className="sequence-recurrence-count" role="status">{chosen.length} selected</span></div>{!chosen.length ? <EmptyState title="Selected groups or individuals are no longer available" description="Go back and choose another group or individual." /> : <Accordion toggleVariant="outline" toggleLabel="Options" value={expanded} onValueChange={setExpanded} items={chosen.map(group => ({
            value: group.id,
            title: <span className="sequence-series-title"><CalendarRange size={18} aria-hidden="true" /><span><strong>{group.title}</strong><small>{group.classes.length} classes · From {dateLabel(group.classes[0].date)}</small></span></span>,
            actions: <div className="sequence-start-field"><FormField label="Start sequence on" orientation="horizontal" density="compact" error={group.requestedCount > 0 && !group.validStart ? "Choose an available starting class." : undefined}>
                  <Select aria-label={"Start sequence on for " + group.title} value={group.startClassId} disabled={!group.startClasses.length} onChange={event => changeStart(group.id, event.target.value)}>
                    {!group.validStart && <option value={group.startClassId}>{group.startClassId ? "Selected class is no longer available" : "No eligible classes"}</option>}
                    {group.startClasses.map(item => <option key={item.id} value={item.id}>{classDateLabel(item)}</option>)}
                  </Select>
                </FormField></div>,
            content: <div className="sequence-series-content">
              <div className="sequence-plan-summary"><strong>Lesson plans</strong><p className="sequence-distribution-summary" role="status">{group.selectedCount} selected · {group.assigned} scheduled</p></div>
              {sequenceDistributionNotice(group) && <Alert role="status" density="compact" variant={group.requestedCount > 0 && !group.validStart ? "warning" : "info"}><Info aria-hidden="true" /><AlertTitle>{sequenceDistributionNotice(group)!.title}</AlertTitle><AlertDescription>{sequenceDistributionNotice(group)!.description}</AlertDescription></Alert>}
              
              <ol className="sequence-distribution" aria-label={"Lesson plans to apply for " + group.title}>{group.rows.map(row => <SequencePlanRow key={row.plan.id} row={row} groupTitle={group.title} onIncludedChange={(planId, included) => changeIncluded(group.id, planId, included)} />)}</ol>
            </div>
          }))} />}
          </>}
          {error && <p role="alert">{error}</p>}
      </section>
      <aside className="bulk-preview" aria-label="Sequence details" tabIndex={0}><h2 className="bulk-panel-title">Sequence details</h2><div className="sequence-details">
        <SequenceThumbnail sequence={sequence} layout="preview" />
        <h3>{sequence.title}</h3><p>{sequence.description}</p>
        <div className="sequence-tags"><Badge tone="info">{sequence.plans.length} Lesson Plan{sequence.plans.length === 1 ? "" : "s"}</Badge>{sequence.levels.map(level => <Badge key={level}>{level}</Badge>)}</div>
        <h4>Lesson plan order</h4>
        <ol className="sequence-plan-order" role="list">{sequence.plans.map((plan, index) => <li key={plan.id}>
          <img src={"/lesson-plans/" + plan.thumbnail} alt="" width={56} height={40} />
          <div><h5>{index + 1}. {plan.title}</h5><p>{plan.goal}</p></div>
        </li>)}</ol>
      </div></aside>
    </div></div>}
  </Dialog>;
}
