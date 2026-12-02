"use client";
import { useMemo, useState, type ChangeEvent } from "react";
import { BookOpen, CalendarRange, Copy, Pencil, Search, Tag, Trash2 } from "lucide-react";
import { Badge, EmptyState, IconButton, Input, Pagination, Select, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/src/design-system";
import "./lesson-plan-sequences.css";

import { sequences } from "./sequence-data";
import { SequenceThumbnail } from "./SequenceThumbnail";
import { SequencePlanningDialog } from "./SequencePlanningDialog";
import { sequenceApplicationCount } from "./application-history";
import type { BulkPlanningProps } from "./BulkPlanningDialog";
const dateLabel = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const distinct = (key: "levels" | "grammars" | "tags") => [...new Set(sequences.flatMap(item => item[key]))].sort();

export function LessonPlanSequenceList(props: BulkPlanningProps) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [grammar, setGrammar] = useState("");
  const [tag, setTag] = useState("");
  const [sortAscending, setSortAscending] = useState<boolean | undefined>(undefined);
  const [page, setPage] = useState(1);
  const filtered = useMemo(() => {
    const items = sequences.filter(item => item.title.toLocaleLowerCase("en").includes(query.trim().toLocaleLowerCase("en")) && (!level || item.levels.includes(level)) && (!grammar || item.grammars.includes(grammar)) && (!tag || item.tags.includes(tag)));
    return sortAscending === undefined ? items : items.sort((a, b) => a.title.localeCompare(b.title, "en") * (sortAscending ? 1 : -1));
  }, [query, level, grammar, tag, sortAscending]);
  const applicationCounts = useMemo(() => new Map(sequences.map(sequence => [sequence.id, sequenceApplicationCount(props.applications, sequence.id)])), [props.applications]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10));
  const rows = filtered.slice((page - 1) * 10, page * 10);
  const change = (setter: (value: string) => void) => (event: ChangeEvent<HTMLSelectElement>) => { setter(event.target.value); setPage(1); };

  return <section className="lesson-sequences" aria-label="Lesson plan sequences">
    <div className="lesson-sequences-filters">
      <div className="lesson-sequences-filter-group">
        <div className="lesson-sequences-search"><Input aria-label="Search lesson plan sequences" placeholder="Search by name" startIcon={<Search />} value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} /></div>
        <div className="lesson-sequences-level"><Select aria-label="Filter sequences by level" size="small" startIcon={<Tag />} value={level} onChange={change(setLevel)}><option value="">All Levels</option>{distinct("levels").map(item => <option key={item}>{item}</option>)}</Select></div>
        <div className="lesson-sequences-topic"><Select aria-label="Filter sequences by grammar" size="small" startIcon={<BookOpen />} value={grammar} onChange={change(setGrammar)}><option value="">All Grammars</option>{distinct("grammars").map(item => <option key={item}>{item}</option>)}</Select></div>
        <div className="lesson-sequences-topic"><Select aria-label="Filter sequences by tag" size="small" startIcon={<Tag />} value={tag} onChange={change(setTag)}><option value="">All Tags</option>{distinct("tags").map(item => <option key={item}>{item}</option>)}</Select></div>
      </div>
    </div>
    <div className="lesson-sequences-list">
      {rows.length ? <Table aria-label="Lesson plan sequence list" className="lesson-sequences-table" cellPadding="wide">
        <colgroup><col /><col className="lesson-sequences-col-plans" /><col className="lesson-sequences-col-actions" /></colgroup>
        <TableHeader><TableRow><TableHead sortDirection={sortAscending === undefined ? "none" : sortAscending ? "ascending" : "descending"} onSort={() => setSortAscending(value => value === undefined ? true : !value)}>Sequence</TableHead><TableHead>Lesson plans</TableHead><TableHead align="right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>{rows.map(item => <TableRow key={item.id}>
          <TableCell><div className="lesson-sequence-identity"><SequenceThumbnail sequence={item} /><div className="lesson-sequence-copy"><strong>{item.title}</strong><p>{item.description}</p></div></div></TableCell>
          <TableCell><div className="lesson-sequence-status"><Badge>{item.lessonCount} Lesson Plan{item.lessonCount === 1 ? "" : "s"}</Badge><Badge>{(applicationCounts.get(item.id) ?? 0)} {(applicationCounts.get(item.id) ?? 0) === 1 ? "application" : "applications"}</Badge><span>Updated {dateLabel(item.updatedAt)}</span></div></TableCell>
          <TableCell align="right"><div className="lesson-sequence-actions"><SequencePlanningDialog {...props} sequence={item} trigger={<IconButton size="small" variant="ghost" label={"Bulk planning for " + item.title} title="Bulk planning" icon={<CalendarRange />} />} /><IconButton size="small" variant="ghost" label={`Edit ${item.title}`} title="Edit sequence" icon={<Pencil />} disabled /><IconButton size="small" variant="ghost" label={`Copy ${item.title}`} title="Copy sequence" icon={<Copy />} disabled /><IconButton size="small" variant="ghost" label={`Remove ${item.title}`} title="Remove sequence" icon={<Trash2 />} disabled /></div></TableCell>
        </TableRow>)}</TableBody>
      </Table> : <div className="lesson-sequences-empty"><EmptyState title="No matching sequences" description="Try a different search or clear your filters." /></div>}
    </div>
    <footer className="lesson-sequences-footer"><span>Showing {rows.length} of {filtered.length}</span><Pagination pageCount={pageCount} page={page} onPageChange={setPage} /></footer>
  </section>;
}
