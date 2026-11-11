import type { Meta, StoryObj } from "@storybook/react-vite";
import { Check, Eye, UserRound } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button, Dialog, FormField, Input, SearchInput, Select, StatusBadge, Textarea } from ".";

const meta = { title: "Components/Core/Fields", tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const frame = (children: ReactNode) => <div style={{ width: 320, display: "grid", gap: 16 }}>{children}</div>;

export const Default: Story = { render: () => frame(<FormField label="Name" required hint="Use the student's full name."><Input placeholder="Enter a name" /></FormField>) };
export const Search: Story = { render: () => frame(<FormField label="Search"><SearchInput placeholder="Search resources" /></FormField>) };
export const SelectField: Story = { render: () => frame(<FormField label="Level"><Select defaultValue="A1"><option value="A1">A1</option><option value="A2">A2</option><option value="B1">B1</option></Select></FormField>) };
const compactFields = <>
  <FormField label="Start sequence on" orientation="horizontal" density="compact"><Select defaultValue="oct-6"><option value="oct-6">Oct 6, 2026 · Tue · 11:00</option></Select></FormField>
  <FormField label="Name" density="compact" required hint="Use the student's full name."><Input placeholder="Enter a name" /></FormField>
  <FormField label="Starting class" orientation="horizontal" density="compact" error="Choose an available class."><Select defaultValue=""><option value="">Choose a class</option></Select></FormField>
  <FormField label="Starting class" orientation="horizontal" density="compact"><Select disabled defaultValue=""><option value="">No eligible classes</option></Select></FormField>
</>;
export const Compact: Story = { render: () => <div className="ds-root" style={{ width: 420, display: "grid", gap: "var(--ds-space-4)" }}>{compactFields}</div> };
export const CompactDark: Story = { render: () => <div className="ds-root" data-theme="dark" style={{ width: 420, display: "grid", gap: "var(--ds-space-4)", padding: "var(--ds-space-4)", background: "var(--ds-background)" }}>{compactFields}</div> };
const startingDates = <FormField label="Start sequence on"><Select defaultValue="2026-10-06"><option value="2026-10-06">Oct 6, 2026 · Tue · 11:00</option><option value="2026-10-08">Oct 8, 2026 · Thu · 11:00</option><option value="2026-10-13">Oct 13, 2026 · Tue · 11:00</option></Select></FormField>;
export const SelectInDialog: Story = { render: () => <Dialog title="Choose starting class" trigger={<Button>Open starting dates</Button>}>{startingDates}</Dialog> };
export const SelectInDialogDark: Story = { render: () => <div data-theme="dark"><Dialog title="Choose starting class" trigger={<Button>Open starting dates</Button>}>{startingDates}</Dialog></div> };
export const Invalid: Story = { render: () => frame(<FormField label="Instructions" error="This field is required."><Textarea invalid placeholder="Describe how this resource should be used" /></FormField>) };
export const Disabled: Story = { render: () => frame(<FormField label="Name"><Input disabled value="Locked value" readOnly /></FormField>) };
export const States: Story = { render: () => frame(<>
  <FormField label="Default"><Input placeholder="Enter a value" /></FormField>
  <FormField label="Hover"><Input data-state="hover" placeholder="Enter a value" /></FormField>
  <FormField label="Focus"><Input data-state="focus" placeholder="Enter a value" /></FormField>
  <FormField label="Filled"><Input data-state="filled" defaultValue="Filled value" /></FormField>
  <FormField label="Disabled"><Input disabled defaultValue="Disabled value" /></FormField>
  <FormField label="Invalid" error="This field is required."><Input invalid data-state="invalid" defaultValue="Invalid value" /></FormField>
</>) };

export const SelectGroups: Story = { render: () => frame(<FormField label="Level"><Select defaultValue="" name="level"><option value="">All levels</option><optgroup label="Basic"><option value="A1">A1 — Beginner</option><option value="A2">A2 — Elementary</option></optgroup><optgroup label="Independent"><option value="B1">B1 — Intermediate</option><option value="B2" disabled>B2 — Unavailable</option></optgroup></Select></FormField>) };
export const SelectForm: Story = { render: () => frame(<form onSubmit={event => { event.preventDefault(); }} style={{ display: "grid", gap: 16 }}><FormField label="Required level" required><Select name="level" defaultValue=""><option value="">Choose a level</option><option value="A1">A1</option><option value="A2">A2</option></Select></FormField><button type="submit">Submit</button><button type="reset">Reset</button></form>) };

export const InputIcons: Story = { render: () => frame(<FormField label="Name"><Input startIcon={<UserRound />} endIcon={<Check />} placeholder="Full name" /></FormField>) };
function PasswordWithAction() { const [visible, setVisible] = useState(false); return frame(<FormField label="Password"><Input type={visible ? "text" : "password"} defaultValue="Example" endAction={{ icon: <Eye />, label: visible ? "Hide password" : "Show password", onClick: () => setVisible(!visible) }} /></FormField>); }
export const InputAction: Story = { render: () => <PasswordWithAction /> };
export const SelectIcon: Story = { render: () => frame(<FormField label="Level"><Select startIcon={<UserRound />} defaultValue="A1"><option value="A1">A1</option><option value="A2">A2</option></Select></FormField>) };

export const SelectWithStatusBadges: Story = { render: () => frame(<FormField label="Starting class"><Select defaultValue="planned" renderOption={option => <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--ds-space-2)" }}><span>{option.value === "planned" ? "Nov 21 · 10:00" : "Nov 28 · 10:00"}</span><StatusBadge status={option.value === "planned" ? "Planned" : "To Plan"} /></span>}><option value="planned">Nov 21 · 10:00 · Planned</option><option value="to-plan">Nov 28 · 10:00 · To Plan</option></Select></FormField>) };
