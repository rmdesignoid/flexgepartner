import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertDialog, Avatar, Breadcrumb, Button, Combobox, ContextMenu, DatePicker, DateRangePicker, Dialog, DialogClose, DropdownMenu, FormField, Input, MultiSelect, Popover, Progress, SegmentedControl, Tabs, ToggleGroup, type MenuItem } from ".";
const meta = { title: "Components/Core/Extended", parameters: { layout: "centered" }, tags: ["autodocs"] } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const options = [{ value: "ana", label: "Ana Martins", icon: <Avatar name="Ana Martins" size="extra-tiny" /> }, { value: "lucas", label: "Lucas Costa", icon: <Avatar name="Lucas Costa" size="extra-tiny" /> }, { value: "unavailable", label: "Unavailable", icon: <Avatar name="Mariana Santos" size="extra-tiny" />, disabled: true }];
const actions: MenuItem[] = [{ id: "edit", label: "Edit", onSelect: () => {} }, { id: "share", label: "Share", children: [{ id: "link", label: "Copy link", onSelect: () => {} }] }, { id: "disabled", label: "Unavailable", disabled: true }, { id: "separator", separator: true }, { id: "delete", label: "Delete", destructive: true, onSelect: () => {} }];
export const ContextualPopover: Story = { render: () => <Popover label="Help" trigger={<Button>Help</Button>}><p>Contextual help content.</p></Popover> };
export const DialogFooterPopover: Story = { render: () => <Dialog title="Review classes" trigger={<Button>Open review</Button>} footer={<><Popover label="Selected classes" side="top" trigger={<Button variant="outline">2 selected</Button>}><p>Selected classes remain available above the dialog footer.</p></Popover><DialogClose asChild><Button>Done</Button></DialogClose></>}><p>Popover and menu controls in the footer share the dialog overlay layer.</p></Dialog> };
export const EditDialog: Story = { render: () => <Dialog title="Edit resource" description="Update the resource name." trigger={<Button>Edit</Button>} footer={<DialogClose asChild><Button>Save</Button></DialogClose>}><FormField label="Name"><Input defaultValue="Example resource" /></FormField></Dialog> };
export const DestructiveConfirmation: Story = { render: () => <AlertDialog title="Delete resource?" description="This action cannot be undone." actionLabel="Delete" destructive onConfirm={() => {}} trigger={<Button variant="destructive">Delete</Button>} /> };
export const ActionMenu: Story = { render: () => <DropdownMenu label="Actions" trigger={<Button>Actions</Button>} items={actions} /> };
export const ContextActions: Story = { render: () => <ContextMenu label="Resource actions" items={actions}>Right click or press Shift+F10</ContextMenu> };
export const SearchableSelection: Story = { render: () => <Combobox label="Student" options={options} defaultValue="ana" name="student" /> };
export const MultipleSelection: Story = { render: () => <MultiSelect label="Students" options={options} defaultValue={["ana"]} name="students" /> };
export const InvalidSelection: Story = { render: () => <FormField label="Student" required error="Choose a student."><Combobox label="Student" options={options} /></FormField> };
export const DisabledSelections: Story = { render: () => <div style={{ display: "grid", gap: 16 }}><Combobox label="Student" options={options} disabled /><MultiSelect label="Students" options={options} disabled /><DatePicker label="Date" disabled /><DateRangePicker label="Period" disabled /></div> };
export const SingleSegment: Story = { render: () => <SegmentedControl label="Size" defaultValue="regular" items={[{ value: "small", label: "Small" }, { value: "regular", label: "Regular" }, { value: "large", label: "Large" }]} /> };
export const IndependentToggles: Story = { render: () => <ToggleGroup type="multiple" label="Formatting" defaultValue={["bold"]} items={[{ value: "bold", label: "Bold" }, { value: "italic", label: "Italic" }, { value: "underline", label: "Underline", disabled: true }]} /> };
export const SingleDate: Story = { render: () => <DatePicker label="Lesson date" defaultValue={new Date(2026, 9, 14)} name="date" /> };
export const DateInterval: Story = { render: () => <DateRangePicker label="Reporting period" defaultValue={{ from: new Date(2026, 9, 14), to: new Date(2026, 9, 21) }} name="period" /> };
export const BoundedCalendar: Story = { render: () => <DatePicker label="Lesson date" minDate={new Date(2026, 9, 1)} maxDate={new Date(2026, 9, 31)} /> };
export const Hierarchy: Story = { render: () => <Breadcrumb items={[{ label: "Planner", href: "/" }, { label: "Resources", href: "/resources" }, { label: "Lesson" }]} /> };

export const WideWorkspaceDialog: Story = { render: () => <Dialog size="wide" layout="workspace" title="Select destination classes" description="A tall, viewport-adaptive workspace with a scrollable body and persistent actions." trigger={<Button>Open workspace</Button>} footer={<><DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose><Button disabled>Apply to classes</Button></>}><div style={{ width: "100%", minHeight: 0, overflow: "auto", display: "grid", gap: "var(--ds-space-4)" }}><FormField label="Search classes"><Input placeholder="Student or group" /></FormField>{Array.from({ length: 20 }, (_, i) => <p key={i}>Destination class {i + 1}</p>)}</div></Dialog> };
export const CenteredConfirmationDialog: Story = { render: () => <Dialog hideHeader title="Sequence applied" description="Your classes were updated." trigger={<Button>Open centered confirmation</Button>}><div style={{ display: "grid", gap: "var(--ds-space-4)", textAlign: "center" }}><h2>Sequence applied</h2><p>Your classes were updated.</p><DialogClose asChild><Button>Done</Button></DialogClose></div></Dialog> };
export const BlockingProgressDialog: Story = { render: () => <Dialog hideHeader dismissible={false} title="Applying sequence" description="Task in progress." trigger={<Button>Open blocking progress</Button>}><h2>Applying sequence</h2><Progress label="Applying sequence" value={50} /></Dialog> };
export const CenteredConfirmationDark: Story = { render: () => <div className="ds-root" data-theme="dark"><Dialog hideHeader title="Sequence applied" trigger={<Button>Open centered confirmation</Button>}><h2>Sequence applied</h2><DialogClose asChild><Button>Done</Button></DialogClose></Dialog></div> };

function WorkspaceSidePanelExample({ dark = false }: { dark?: boolean }) {
  return <div className="ds-root" data-theme={dark ? "dark" : "light"}><Dialog size="wide" layout="workspace" bodyPadding="none" title="Select destination classes" description="The information panel joins the body edges and scrolls independently." trigger={<Button>Open workspace with side panel</Button>} footer={<><DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose><Button disabled>Apply to classes</Button></>}>
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 280px", width: "100%", minHeight: 0 }}>
      <section aria-label="Destination classes" style={{ padding: "var(--ds-space-6)", overflow: "auto", minWidth: 0 }}><FormField label="Search classes"><Input placeholder="Student or group" /></FormField>{Array.from({ length: 20 }, (_, i) => <p key={i}>Destination class {i + 1}</p>)}</section>
      <aside aria-label="Lesson plan details" tabIndex={0} style={{ padding: "var(--ds-space-5)", borderLeft: "1px solid var(--ds-border)", background: "var(--ds-surface)", overflow: "auto", minWidth: 0 }}><h3>Lesson plan details</h3><p>Talking About Sports</p><p>Practice sports vocabulary and speaking with your classmates.</p></aside>
    </div>
  </Dialog></div>;
}
export const WorkspaceSidePanel: Story = { render: () => <WorkspaceSidePanelExample /> };
export const WorkspaceSidePanelDark: Story = { render: () => <WorkspaceSidePanelExample dark /> };

function WorkspaceHeaderTabsExample({ dark = false }: { dark?: boolean }) {
  const [tab, setTab] = useState("library");
  return <div className="ds-root" data-theme={dark ? "dark" : "light"}><Dialog size="wide" layout="workspace" title="Application history" description="Review applications by collection." headerContent={<Tabs label="Application origin" size="small" value={tab} onChange={setTab} items={[{ value: "library", label: "Lesson Plans Library" }, { value: "sequence", label: "Lesson Plan Sequence" }]} />} trigger={<Button>Open header tabs</Button>} footer={<DialogClose asChild><Button>Close</Button></DialogClose>}><div style={{ width: "100%", minHeight: 0, overflow: "auto" }}><p>{tab === "library" ? "Library applications" : "Sequence applications"}</p>{Array.from({ length: 30 }, (_, index) => <p key={index}>Application {index + 1}</p>)}</div></Dialog></div>;
}
export const WorkspaceHeaderTabs: Story = { parameters: { docs: { description: { story: "Tabs sit flush against the fixed header bottom, with a single divider above the scrolling body." } } }, render: () => <WorkspaceHeaderTabsExample /> };
export const WorkspaceHeaderTabsDark: Story = { render: () => <WorkspaceHeaderTabsExample dark /> };

function PanelDialogExample({ dark = false }: { dark?: boolean }) {
  return <div className="ds-root" data-theme={dark ? "dark" : "light"}><Dialog size="large" layout="panel" title="App access" description="Choose a destination or share access." trigger={<Button>Open access panel</Button>}><p>A content-sized dialog with a separated header and a muted body.</p><FormField label="Link"><Input readOnly value="https://example.com" /></FormField><DialogClose asChild><Button variant="outline">Done</Button></DialogClose></Dialog></div>;
}
export const PanelDialog: Story = { render: () => <PanelDialogExample /> };
export const PanelDialogDark: Story = { render: () => <PanelDialogExample dark /> };

export const TitleOnlyWorkspaceDialog: Story = { render: () => <Dialog size="wide" layout="workspace" title="Apply lesson plan sequence" trigger={<Button>Open title-only workspace</Button>}><p>Select groups or individuals.</p></Dialog> };
