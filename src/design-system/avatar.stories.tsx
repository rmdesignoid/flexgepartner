import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar, AvatarStack, GroupMarker } from ".";

const people = [
  { name: "Ana Martins", src: "/avatar-photo.png" },
  { name: "Gabriel Santos", src: "/avatar-photo-gabriel.png" },
  { name: "Mariana Costa", src: "/avatar-photo-mariana.png" },
  { name: "Rafael Paz" },
  { name: "Camila Rocha" },
]; 

const meta = { title: "Components/Core/Avatar", component: Avatar, args: { name: "Ana Martins" }, tags: ["autodocs"], parameters: { layout: "centered" }, argTypes: { size: { control: "select", options: ["extra-tiny", "tiny", "small", "regular"] } } } satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Initials: Story = { args: { name: "Ana Martins", size: "md" } };
export const GroupIdentity: Story = { render: () => <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-space-2)' }}><GroupMarker label="B1 Group" /><span>B1 Group</span><Avatar name="Gabriel Santos" src="/student-avatars/gabriel-santos.png" size="extra-tiny" /><span>Gabriel Santos</span></div> };
export const GroupIdentityDark: Story = { render: () => <div className="ds-root" data-theme="dark" style={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-space-2)' }}><GroupMarker label="B1 Group" /><span>B1 Group</span><Avatar name="Gabriel Santos" size="extra-tiny" /><span>Gabriel Santos</span></div> };
export const Photos: Story = { render: () => <div style={{ display: "flex", alignItems: "center", gap: 16 }}><Avatar {...people[0]} size="tiny" /><Avatar {...people[1]} size="small" /><Avatar {...people[2]} size="regular" /></div> };
export const Stacks: Story = { render: () => <div style={{ display: "grid", gap: 24 }}><div><p style={{ margin: "0 0 8px", color: "var(--ds-muted)" }}>Three people</p><AvatarStack items={people.slice(0, 3)} /></div><div><p style={{ margin: "0 0 8px", color: "var(--ds-muted)" }}>Overflow count</p><AvatarStack items={people} max={3} /></div><div><p style={{ margin: "0 0 8px", color: "var(--ds-muted)" }}>Large stack</p><AvatarStack items={people} max={4} size="regular" /></div></div> };
