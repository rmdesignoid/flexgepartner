"use client";

import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, LaptopMinimal } from 'lucide-react';
import { Button, Card, Dialog, FormField, Input, LinkButton } from '@/src/design-system';

// Official destinations are documented in the Flexge Knowledge Base.
const accessGroups = [
  { id: 'academic', title: 'Academic', description: 'For teens and adults.', links: [
    { id: 'academic-web', title: 'Web App', detail: 'Learn in your browser', url: 'https://student.flexge.com/', icon: 'web' },
    { id: 'academic-ios', title: 'iOS', detail: 'Download on the App Store', url: 'https://apps.apple.com/us/app/flexge/id1421907331', icon: 'apple' },
    { id: 'academic-android', title: 'Android', detail: 'Get it on Google Play', url: 'https://play.google.com/store/apps/details?id=com.flexge.studentmobile', icon: 'play' },
  ] },
  { id: 'kids', title: 'Kids', description: 'For children.', links: [
    { id: 'kids-web', title: 'Web App', detail: 'Learn in your browser', url: 'https://kids.flexge.com/', icon: 'web' },
  ] },
] as const;
const accessLinks = accessGroups.flatMap(group => group.links.map(link => ({ ...link, audience: group.title })));

export function StudentAppAccess() {
  const [copied, setCopied] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (resetTimer.current) clearTimeout(resetTimer.current); }, []);

  async function copyLink(id: string, url: string) {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    setCopied(null);
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(id);
      resetTimer.current = setTimeout(() => setCopied(null), 2500);
    } catch {
      setCopyError(id);
    }
  }

  return (
    <section className="sa-access-banner" aria-labelledby="sa-access-title">
      <div className="sa-access-banner-visual" aria-hidden="true">
        <div className="sa-access-banner-desktop"><img src="/student-app/access-desktop.png" alt="" /></div>
        <div className="sa-access-banner-mobile"><img src="/student-app/access-mobile.png" alt="" /></div>
      </div>
      <div className="sa-access-copy">
        <h2 id="sa-access-title">Share the Student App Access</h2>
        <p>Find access and download links for Academic and Kids.</p>
      </div>
      <Dialog
        title="Student App access"
        description="Open an app or copy a link to send to your students."
        size="large"
        layout="panel"
        onOpenChange={() => {
          if (resetTimer.current) clearTimeout(resetTimer.current);
          setCopied(null);
          setCopyError(null);
        }}
        trigger={<Button>Access &amp; downloads</Button>}
      >
        <div className="sa-access-content">
          {accessGroups.map(group => <section key={group.id} className="sa-access-group" aria-labelledby={`sa-access-${group.id}-title`}>
            <header className="sa-access-group-heading"><h3 id={`sa-access-${group.id}-title`}>{group.title}</h3></header>
            <div className="sa-access-platforms">
              {group.links.map(({ id, title, detail, url, icon }) => (
                <Card key={id} aria-label={`${group.title} ${title}`}>
                  <div className="sa-access-row">
                    <div className="sa-access-platform-heading"><span className={`sa-access-platform-icon sa-access-platform-icon--${icon}`}>{icon === 'web' ? <LaptopMinimal size={16} aria-hidden="true" /> : <img src={`/student-app/access-${icon}.svg`} alt="" />}</span><div className="sa-access-platform"><h4>{title}</h4><small>{detail}</small></div></div>
                    <div className="sa-access-actions">
                      <LinkButton href={url} target="_blank" rel="noopener noreferrer" variant="outline" size="small" aria-label={`Open ${group.title} ${title} in a new tab`} endIcon={<ExternalLink />}>Open</LinkButton>
                      <Button variant="outline" size="small" aria-label={copied === id ? `${group.title} ${title} link copied` : `Copy ${group.title} ${title} link`} startIcon={copied === id ? <Check /> : <Copy />} onClick={() => copyLink(id, url)}>{copied === id ? 'Link copied' : 'Copy link'}</Button>
                    </div>
                  </div>
                  {copyError === id && <div className="sa-access-fallback"><FormField label={`${group.title} ${title} link`} hint="Couldn’t copy automatically. Select this link and copy it manually."><Input readOnly value={url} onFocus={event => event.currentTarget.select()} /></FormField></div>}
                </Card>
              ))}
            </div>
          </section>)}
          <span className="sa-access-feedback" role="status" aria-live="polite">{copied ? (() => { const link = accessLinks.find(link => link.id === copied); return link ? `${link.audience} ${link.title} link copied to clipboard.` : ''; })() : copyError ? 'Copy failed. The link is available for manual copying.' : ''}</span>
        </div>
      </Dialog>
    </section>
  );
}
