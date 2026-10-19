"use client";
import { useEffect, useState, type ReactElement } from "react";
import { CalendarRange, Check, Search } from "lucide-react";
import { Accordion, Badge, Button, Card, Checkbox, DateRangePicker, Dialog, EmptyState, Input, Switch } from "@/src/design-system";
import type { BulkPlanningProps } from "./BulkPlanningDialog";
import type { Sequence } from "./sequence-data";
import { SequenceThumbnail } from "./SequenceThumbnail";
import { distributeSequence, filterSequenceClasses, recurringSeries, sequenceAssignments } from "./sequence-planning";
import { currentPlanLabel, planningClock, type ApplicationResult } from "./bulk-planning";
import { PlannerClassStatuses } from "../planner/status";
import { CalendarFilterPopover, emptyCalendarFilters } from "../planner/CalendarFilterPopover";
import { optionsFromClasses, type CalendarFilters } from "../planner/filter-model";
import "./bulk-planning.css";
import "./sequence-planning.css";

const dateLabel = (date: string) => new Date(date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const clockLabel = (minutes: number) => String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
const localDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function SequenceClassRow({ row, groupTitle, onIgnoredChange }: { row: ReturnType<typeof distributeSequence>[number]; groupTitle: string; onIgnoredChange: (id: string, checked: boolean) => void }) {
  return <li className={`sequence-occurrence${row.outside ? " is-outside" : row.skipped ? " is-ignored" : ""}`} aria-disabled={row.outside || row.blocked || undefined}>
    <div className="sequence-occurrence-detail">
      <strong>{dateLabel(row.item.date)} · {clockLabel(row.item.startMinutes)}–{clockLabel(row.item.startMinutes + row.item.duration)}</strong>
      <PlannerClassStatuses classStatus={row.item.classStatus} planningStatus={row.item.status} />
      {row.outside ? <><Badge>Outside sequence</Badge><p>{currentPlanLabel(row.item)} · No changes</p></> : <p>{row.skipped ? "Ignored — existing planning kept" : row.blocked ? row.reason : row.position + ". " + row.plan?.title}</p>}
      {row.plan && row.alreadyApplied && <Badge tone="success">Already applied</Badge>}
      {row.replacement && <small className="sequence-warning">Will replace: {currentPlanLabel(row.item)}</small>}
    </div>
    <label className="sequence-ignore"><Switch checked={row.skipped} disabled={row.blocked || row.outside} aria-label={"Ignore class on " + row.item.date + " at " + clockLabel(row.item.startMinutes) + " for " + groupTitle} onChange={event => onIgnoredChange(row.item.id, event.target.checked)} />Ignore</label>
  </li>;
}

export function SequencePlanningDialog({ sequence, trigger, classes, onApplySequence, onOpenClass }: BulkPlanningProps & { sequence: Sequence; trigger: ReactElement }) {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [until, setUntil] = useState("");
  const [filters, setFilters] = useState<CalendarFilters>(emptyCalendarFilters);
  const [hideCanceled, setHideCanceled] = useState(false);
  const periodAnchor = new Date(planningClock(now).date + "T00:00:00");
  const [selected, setSelected] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [ignored, setIgnored] = useState<Set<string>>(() => new Set());
  const [replaceConfirmed, setReplaceConfirmed] = useState(false);
  const [results, setResults] = useState<ApplicationResult[] | null>(null);
  const [resultSummary, setResultSummary] = useState({ ignored: 0, outside: 0 });
  const [error, setError] = useState("");
  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, [open]);
  const allGroups = recurringSeries(classes);
  const groups = recurringSeries(filterSequenceClasses(classes, { from, until, filters, hideCanceled })).map(group => {
    const rows = distributeSequence(group.classes, sequence.plans, ignored);
    const assigned = rows.filter(row => row.plan).length;
    return { ...group, rows, activeRows: rows.filter(row => !row.outside), outsideRows: rows.filter(row => row.outside), assigned, missing: sequence.plans.length - assigned, assignments: sequenceAssignments(rows) };
  });
  const chosen = groups.filter(group => selected.includes(group.id));
  const assignments = chosen.flatMap(group => group.assignments);
  const replacements = chosen.flatMap(group => group.rows).filter(row => row.replacement).length;
  const incomplete = chosen.some(group => group.missing > 0);
  const visible = groups.filter(group => group.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const selectable = visible.filter(group => !group.missing && group.assignments.length > 0);
  const allSelected = selectable.length > 0 && selectable.every(group => selected.includes(group.id));
  const selectedIgnored = chosen.flatMap(group => group.rows).filter(row => row.skipped).length;
  const selectedOutside = chosen.reduce((count, group) => count + group.outsideRows.length, 0);
  function changeOpen(next: boolean) {
    setOpen(next);
    if (next) {
      const current = new Date();
      const today = new Date(planningClock(current).date + "T00:00:00");
      const end = new Date(today); end.setDate(end.getDate() + 30);
      setFrom(localDate(today)); setUntil(localDate(end)); setFilters(emptyCalendarFilters); setHideCanceled(false);
      setNow(current); setQuery(""); setSelected([]); setIgnored(new Set()); setReplaceConfirmed(false); setResults(null); setError("");
      setResultSummary({ ignored: 0, outside: 0 });
      setExpanded(recurringSeries(classes).slice(0, 1).map(group => group.id));
    }
  }
  function resetSelection() { setSelected([]); setReplaceConfirmed(false); }
  function changeIgnored(id: string, checked: boolean) {
    setIgnored(current => { const next = new Set(current); if (checked) next.add(id); else next.delete(id); return next; });
    setReplaceConfirmed(false);
  }
  function apply() {
    setError("");
    try {
      const nextResults = onApplySequence(assignments);
      setResultSummary({ ignored: selectedIgnored, outside: selectedOutside });
      setResults(nextResults);
    }
    catch { setError("Could not apply the sequence. Please try again."); }
  }
  const applied = results?.filter(result => result.success).length ?? 0;
  return <Dialog open={open} onOpenChange={changeOpen} trigger={trigger} size="wide" layout="workspace" title={results ? "Sequence application result" : "Apply sequence to recurring classes"} description={results ? "Review the classes updated in your Planner." : "Select recurrences and review the lesson plan assigned to each class."} footer={results ? <Button onClick={() => setOpen(false)}>Done</Button> : <>
    <span className="sequence-footer-summary" role="status">{chosen.length} recurrences · {assignments.length} classes to update · {selectedIgnored} ignored · {selectedOutside} outside application</span>
    <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
    <Button disabled={!assignments.length || incomplete || (replacements > 0 && !replaceConfirmed)} onClick={apply}>Apply sequence{assignments.length > 0 ? " to " + assignments.length + (assignments.length === 1 ? " class" : " classes") : ""}</Button>
  </>}>
    <div className="bulk-layout">
      <aside className="bulk-preview" aria-label="Sequence details" tabIndex={0}><Card><div className="sequence-details">
        <SequenceThumbnail sequence={sequence} layout="preview" />
        <h3>{sequence.title}</h3><p>{sequence.description}</p>
        <div className="sequence-tags"><Badge tone="info">{sequence.plans.length} Lesson Plan{sequence.plans.length === 1 ? "" : "s"}</Badge>{sequence.levels.map(level => <Badge key={level}>{level}</Badge>)}</div>
        <h4>Lesson plan order</h4>
        <ol className="sequence-plan-order" role="list">{sequence.plans.map((plan, index) => <li key={plan.id}>
          <img src={"/lesson-plans/" + plan.thumbnail} alt="" width={56} height={40} />
          <div><h5>{index + 1}. {plan.title}</h5><p>{plan.goal}</p></div>
        </li>)}</ol>
        <p>Updated {dateLabel(sequence.updatedAt)}</p>
      </div></Card></aside>
      <section className="sequence-destinations" aria-label={results ? "Sequence application results" : "Recurring classes"}>
        {results ? <><Card header={<h3>{applied ? "Sequence applied" : "Sequence not applied"}</h3>}><p role="status">{applied} of {results.length} classes updated.</p><p>{resultSummary.ignored} ignored · {resultSummary.outside} outside application. Their existing planning was kept.</p></Card>
          {results.map(result => <Card key={result.id}><div className="sequence-result-row"><div><strong>{result.title}</strong><p>{dateLabel(result.date)}</p><Badge tone={result.success ? "success" : "warning"}>{result.success ? "Applied" : result.message}</Badge></div><Button variant="outline" size="small" onClick={() => { setOpen(false); onOpenClass(result.id); }}>View planning</Button></div></Card>)}
        </> : <>
          <div className="sequence-toolbar bulk-list-toolbar">
            <div className="bulk-filter-bar">
              <Input aria-label="Search recurrences" placeholder="Search student or group" startIcon={<Search />} value={query} onChange={event => setQuery(event.target.value)} />
              <div className="bulk-period"><DateRangePicker label="Class period" value={{ from: from ? new Date(from + "T12:00:00") : undefined, to: until ? new Date(until + "T12:00:00") : undefined }} onValueChange={range => {
                setFrom(range?.from ? localDate(range.from) : "");
                setUntil(range?.to ? localDate(range.to) : "");
                resetSelection();
              }} presets={[7, 30, 90].map(days => { const start = new Date(periodAnchor); start.setHours(12, 0, 0, 0); const end = new Date(start); end.setDate(end.getDate() + days); return { label: `Next ${days} days`, value: { from: start, to: end } }; })} /></div>
              <CalendarFilterPopover filters={filters} onApply={next => { setFilters(next); resetSelection(); }} options={optionsFromClasses(allGroups.flatMap(group => group.classes))} />
            </div>
            <div className="bulk-selection-bar">
              <label><Checkbox aria-label="Select all eligible recurrences" disabled={!selectable.length} checked={allSelected ? true : selectable.some(group => selected.includes(group.id)) ? "indeterminate" : false} onCheckedChange={checked => {
                const ids = new Set(selectable.map(group => group.id));
                setSelected(current => checked === true ? [...current.filter(id => !ids.has(id)), ...ids] : current.filter(id => !ids.has(id)));
                setReplaceConfirmed(false);
              }} />Select all eligible recurrences ({selectable.length})</label>
              <div className="bulk-selection-actions"><label className="bulk-hide-canceled"><Switch checked={hideCanceled} onChange={event => { setHideCanceled(event.target.checked); resetSelection(); }} />Hide canceled classes</label></div>
            </div>
          </div>
          {!visible.length ? <EmptyState title={allGroups.length ? "No matching recurrences" : "No recurring classes"} description={allGroups.length ? "Change the date range, search or planning filters." : "Create recurring classes in the Planner to apply this sequence."} /> : <Accordion value={expanded} onValueChange={setExpanded} items={visible.map(group => ({
            value: group.id,
            selected: selected.includes(group.id),
            actions: <label className="sequence-select"><Switch aria-label={"Apply sequence to " + group.title} checked={selected.includes(group.id)} onChange={event => { const checked = event.target.checked; setSelected(current => checked ? [...current.filter(id => id !== group.id), group.id] : current.filter(id => id !== group.id)); setReplaceConfirmed(false); }} />Apply sequence</label>,
            title: <span className="sequence-series-title"><CalendarRange size={18} aria-hidden="true" /><span>{group.title}<small>{group.classes.length} classes in period · {dateLabel(group.classes[0].date)} onwards</small></span><Badge tone={selected.includes(group.id) ? "success" : "neutral"}>{selected.includes(group.id) ? <><Check size={12} aria-hidden="true" />Selected</> : group.assigned + "/" + sequence.plans.length + " plans"}</Badge></span>,
            content: <div className="sequence-series-content">
              <p className="sequence-distribution-summary" role="status">{sequence.plans.length} plans · {group.assigned} classes in sequence · {group.rows.filter(row => row.skipped).length} ignored · {group.outsideRows.length} outside application{group.rows.some(row => row.alreadyApplied) ? " · " + group.rows.filter(row => row.alreadyApplied).length + " already applied" : ""}{group.rows.some(row => row.blocked) ? " · " + group.rows.filter(row => row.blocked).length + " unavailable" : ""}</p>
              {group.missing > 0 && <p className="sequence-warning" role="status">{group.missing} lesson plan{group.missing === 1 ? "" : "s"} still need a class. Expand the period or include an ignored class before applying this recurrence.</p>}
              <ol className="sequence-distribution" aria-label={"Sequence preview for " + group.title}>{group.activeRows.map(row => <SequenceClassRow key={row.item.id} row={row} groupTitle={group.title} onIgnoredChange={changeIgnored} />)}</ol>
              {group.outsideRows.length > 0 && <Accordion items={[{
                value: "outside",
                title: "Next classes — outside this application (" + group.outsideRows.length + ")",
                content: <ol className="sequence-distribution" aria-label={"Classes outside the sequence for " + group.title}>{group.outsideRows.map(row => <SequenceClassRow key={row.item.id} row={row} groupTitle={group.title} onIgnoredChange={changeIgnored} />)}</ol>
              }]} />}
            </div>
          }))} />}
          {replacements > 0 && <label className="sequence-replacement"><Checkbox checked={replaceConfirmed} onCheckedChange={checked => setReplaceConfirmed(checked === true)} />Replace existing planning in {replacements} selected classes.</label>}
          {incomplete && <p className="sequence-warning" role="status">Complete the distribution for every selected recurrence to apply the sequence.</p>}
          {error && <p role="alert">{error}</p>}
        </>}
      </section>
    </div>
  </Dialog>;
}
