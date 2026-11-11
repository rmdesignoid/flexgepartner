import { Avatar, GroupMarker } from '@/src/design-system';
import './class-identity.css';

export type ClassIdentityData = { kind?: string; studentName?: string; title: string; color?: string; avatarSrc?: string };

export function ClassIdentity({ item }: { item: ClassIdentityData }) {
  const individual = item.kind === 'individual' || (!item.kind && Boolean(item.studentName));
  return <span className="planning-class-identity">{individual
    ? <Avatar name={item.studentName ?? item.title} src={item.avatarSrc} size="extra-tiny" />
    : <GroupMarker color={item.color} />}</span>;
}
