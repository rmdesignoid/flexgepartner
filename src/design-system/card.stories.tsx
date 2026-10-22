import { Search } from "lucide-react";
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Card, EmptyState, Switch } from ".";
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
export const CompactDark: Story = { render: () => <div className="ds-root" data-theme="dark"><Card density="compact" tone="muted">A compact muted surface.</Card></div> };
