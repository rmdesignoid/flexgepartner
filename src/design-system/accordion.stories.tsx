import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Accordion, Checkbox, Switch } from ".";
const meta = { title: "Components/Core/Accordion", component: Accordion, tags: ["autodocs"], parameters: { layout: "padded" } } satisfies Meta<typeof Accordion>;
export default meta;
type Story = StoryObj<typeof meta>;
const items = [
  { value: "first", title: "Recurring classes", content: <p>Review the classes in this recurrence.</p> },
  { value: "second", title: "Sequence settings", content: <label><Switch /> Ignore this class</label> },
  { value: "disabled", title: "Unavailable recurrence", content: null, disabled: true },
];
export const Default: Story = { args: { items } };
export const Expanded: Story = { args: { items, defaultValue: ["first", "second"] } };
export const OutlineToggle: Story = { args: { items, toggleVariant: "outline" } };
export const OutlineToggleDark: Story = { args: { items, toggleVariant: "outline" }, render: args => <div className="ds-root" data-theme="dark"><Accordion {...args} /></div> };
export const LabeledToggle: Story = { args: { items, toggleVariant: "outline", toggleLabel: "Options" } };
export const LabeledToggleDark: Story = { args: { items, toggleVariant: "outline", toggleLabel: "Options" }, render: args => <div className="ds-root" data-theme="dark"><Accordion {...args} /></div> };
export const Compact: Story = { args: { items, density: "compact", defaultValue: ["first"] } };
export const CompactDark: Story = { args: { items, density: "compact" }, render: args => <div className="ds-root" data-theme="dark"><Accordion {...args} /></div> };
export const InteractiveContent: Story = { args: { items: [{ value: "selection", title: "Select recurrence", content: <label><Checkbox /> Apply to this recurrence</label> }], defaultValue: ["selection"] } };
export const Dark: Story = { args: { items }, render: () => <div className="ds-root" data-theme="dark"><Accordion items={items} defaultValue={["first"]} /></div> };
function HeaderSelectionExample({ dark = false }: { dark?: boolean }) {
  const [selected, setSelected] = useState(false);
  return <div className="ds-root" data-theme={dark ? "dark" : undefined}><Accordion items={[{
    value: "recurrence", title: selected ? "Recurring classes — Selected ✓" : "Recurring classes", selected,
    actions: <label><Switch checked={selected} onChange={event => setSelected(event.target.checked)} /> Apply sequence</label>,
    content: <p>Selection and expansion work independently.</p>
  }]} /></div>;
}
export const HeaderSelection: Story = { args: { items }, render: () => <HeaderSelectionExample /> };
export const HeaderSelectionDark: Story = { args: { items }, render: () => <HeaderSelectionExample dark /> };
export const LongHeaderWithAction: Story = { args: { items: [{ value: "long", title: "Recurring classes with a longer title that wraps on narrower screens", actions: <label><Switch aria-label="Apply sequence to recurring classes" /> Apply sequence</label>, content: <p>The heading fills the header; the independent switch appears before the trailing chevron.</p> }] } };
export const DisabledHeaderAction: Story = { args: { items: [{ value: "unavailable", title: "Unavailable recurrence", disabled: true, actions: <Switch disabled aria-label="Apply sequence to unavailable recurrence" />, content: null }] } };
