"use client";

import { useEffect, useRef, useState } from 'react';
import { Apple, Check, Copy, ExternalLink, Monitor, Smartphone } from 'lucide-react';
import { Badge, Button, Card, Dialog, FormField, Input, LinkButton } from '@/src/design-system';

// Official destinations: knowledge.flexge.com/pt-br/o-que-e-test-user,
// apps.apple.com/us/app/flexge/id1421907331 and the Flexge Google Play listing.
const accessLinks = [
  { id: 'web', title: 'Web App', detail: 'Access from a computer browser', url: 'https://student.flexge.com/', Icon: Monitor },
  { id: 'ios', title: 'iOS', detail: 'Download on the App Store', url: 'https://apps.apple.com/us/app/flexge/id1421907331', Icon: Apple },
  { id: 'android', title: 'Android', detail: 'Get it on Google Play', url: 'https://play.google.com/store/apps/details?id=com.flexge.studentmobile', Icon: Smartphone },
] as const;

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
      <img className="sa-access-thumbnail" src="/student-app/course-hero.svg" alt="" width={112} height={72} />
      <div className="sa-access-copy">
        <h2 id="sa-access-title">Discover the Student App</h2>
        <p>Find the app links and share access with your students.</p>
      </div>
      <Dialog
        title="Share the Student App"
        description="Access and download links for the web, iOS and Android."
        size="wide"
        hideHeader
        onOpenChange={() => {
          if (resetTimer.current) clearTimeout(resetTimer.current);
          setCopied(null);
          setCopyError(null);
        }}
        trigger={<Button variant="outline">Share with students</Button>}
      >
        <div className="sa-access-content">
          <header className="sa-access-hero">
            <div className="sa-access-hero-copy">
              <Badge tone="info">Web &amp; mobile</Badge>
              <h2>Share the Student App</h2>
              <p>Help your students keep learning wherever they are, with their courses, activities and progress in one place.</p>
            </div>
            <figure className="sa-access-visual">
              <img src="/student-app/course-hero.svg" alt="Student App on mobile and desktop" width={400} height={300} />
            </figure>
          </header>
          <section className="sa-access-share" aria-labelledby="sa-share-title">
            <div><h3 id="sa-share-title">Access and download links</h3><p>Copy a link to send to your students, or open it in a new tab.</p></div>
            <div className="sa-access-platforms">
            {accessLinks.map(({ id, title, detail, url, Icon }) => (
              <Card key={id}>
                <div className="sa-access-row">
                  <div className="sa-access-platform-heading"><span className="sa-access-platform-icon"><Icon size={24} aria-hidden="true" /></span><div className="sa-access-platform"><h4>{title}</h4><small>{detail}</small></div></div>
                  <div className="sa-access-actions">
                    <LinkButton href={url} target="_blank" rel="noopener noreferrer" variant="outline" size="small" aria-label={`Open ${title} in a new tab`} endIcon={<ExternalLink />}>Open</LinkButton>
                    <Button variant="outline" size="small" aria-label={copied === id ? `${title} link copied` : `Copy ${title} link`} startIcon={copied === id ? <Check /> : <Copy />} onClick={() => copyLink(id, url)}>{copied === id ? 'Copied!' : 'Copy link'}</Button>
                  </div>
                </div>
                {copyError === id && <div className="sa-access-fallback"><FormField label={`${title} link`} hint="Couldn’t copy automatically. Select this link and copy it manually."><Input readOnly value={url} onFocus={event => event.currentTarget.select()} /></FormField></div>}
              </Card>
            ))}
            </div>
            <span className="sa-access-feedback" role="status" aria-live="polite">{copied ? `${accessLinks.find(link => link.id === copied)?.title} link copied to clipboard.` : copyError ? 'Copy failed. The link is available for manual copying.' : ''}</span>
          </section>
        </div>
      </Dialog>
    </section>
  );
}
