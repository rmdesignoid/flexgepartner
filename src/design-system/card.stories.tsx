import { Search } from "lucide-react";
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Card, EmptyState, Switch, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from ".";
import { CardExamples, LessonPlanCardExample, LessonResourcesCardExample } from "./card-examples";

const meta = { title: "Components/Core/Card", component: Card, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { render: () => <div style={{ width: 400, maxWidth: "100%" }}><LessonPlanCardExample /></div> };
export const Resources: Story = { render: () => <div style={{ width: 400, maxWidth: "100%" }}><LessonResourcesCardExample /></div> };
export const ProductExamples: Story = { render: () => <div style={{ width: 840, maxWidth: "100%" }}><CardExamples /></div> };
export const Empty: Story = { render: () => <Card><EmptyState title="No resources found" description="Try changing the filters or create a new resource." action={<Button><Search size={15} />Search again</Button>} /></Card> };
function MutedCardExample() {
  const [skipped, setSkipped] = useState(true);
  return <Card tone={skipped ? "muted" : "default"}><p>Oct 20, 2026 · 11:00–12:00</p><label><Switch checked={skipped} onChange={event => setSkipped(event.target.checked)} /> Skip class</label></Card>;
}
export const Muted: Story = { render: () => <MutedCardExample /> };
export const MutedDark: Story = { render: () => <div className="ds-root" data-theme="dark"><MutedCardExample /></div> };
export const Compact: Story = { render: () => <Card density="compact">A compact surface for dense lists.</Card> };
export const WithoutShadow: Story = { render: () => <Card shadow={false}>A bordered surface without elevation.</Card> };
export const WithoutShadowDark: Story = { render: () => <div className="ds-root" data-theme="dark"><Card shadow={false}>A bordered surface without elevation.</Card></div> };
export const CompactDark: Story = { render: () => <div className="ds-root" data-theme="dark"><Card density="compact" tone="muted">A compact muted surface.</Card></div> };
function FlushTableExample({ dark = false }: { dark?: boolean }) {
  return <div className="ds-root" data-theme={dark ? "dark" : "light"} style={{ width: 480, maxWidth: "100%" }}><Card density="compact" bodyPadding="none" header="Available classes (2)"><Table aria-label="Available classes"><TableHeader><TableRow><TableHead>Class</TableHead><TableHead>Date</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>B1 Class</TableCell><TableCell>Nov 9, 2026</TableCell></TableRow><TableRow><TableCell>A2 Class</TableCell><TableCell>Nov 10, 2026</TableCell></TableRow></TableBody></Table></Card></div>;
}
export const FlushTable: Story = { render: () => <FlushTableExample /> };
export const FlushTableDark: Story = { render: () => <FlushTableExample dark /> };
