"use client";
import { useEffect, useRef } from "react";
import { CircleCheck } from "lucide-react";
import { Button, Progress } from "@/src/design-system";
import "./planning-application-feedback.css";
import { AppliedClassesSummary } from './AppliedClassesSummary';
import type { ApplicationSummaryGroup } from './application-summary';

export function PlanningApplicationFeedback({ isApplying, progress, applyingTitle, applyingDescription, successTitle, successMessage, groups = [], onDone, onViewPlanner, onOpenClass, variant = 'default' }: {
  isApplying: boolean; progress: number; applyingTitle: string; applyingDescription: string; successTitle: string; successMessage: string; groups?: ApplicationSummaryGroup[]; onDone: () => void; onViewPlanner?: () => void; onOpenClass?: (classId: string) => void; variant?: 'default' | 'sequence';
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { titleRef.current?.focus(); }, [isApplying]);
  if (variant === 'sequence') return <div className="planning-feedback planning-feedback--sequence">
    <header className="planning-feedback-group">
      {!isApplying && <CircleCheck className="planning-feedback-icon" size={28} aria-hidden="true" />}
      <h2 ref={titleRef} tabIndex={-1}>{isApplying ? applyingTitle : successTitle}</h2>
      <p role="status">{isApplying ? applyingDescription : successMessage}</p>
    </header>
    {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
    <section className="planning-feedback-results" aria-label={isApplying ? 'Selected classes' : 'Applied classes'} tabIndex={0}>
      <AppliedClassesSummary groups={groups} applicationProgress={isApplying ? progress : 100} onOpenClass={isApplying ? undefined : onOpenClass} />
    </section>
    {!isApplying && <footer className="planning-feedback-actions"><Button variant="outline" onClick={onDone}>Close</Button>{onViewPlanner && <Button onClick={onViewPlanner}>View in Planner</Button>}</footer>}
  </div>;
  return <div className={`planning-feedback${!isApplying ? ' planning-feedback--results' : ''}`} aria-busy={isApplying}><div className="planning-feedback-group">
    {!isApplying && <CircleCheck className="planning-feedback-icon" size={20} aria-hidden="true" />}
    <h2 ref={titleRef} tabIndex={-1}>{isApplying ? applyingTitle : successTitle}</h2>
    <p role={isApplying ? undefined : "status"}>{isApplying ? applyingDescription : successMessage}</p>
    {isApplying && <><Progress label={applyingTitle} value={progress} /><span className="planning-feedback-percent" aria-hidden="true">{Math.round(progress)}%</span></>}
  </div>{!isApplying && <>
    {/* Keyboard focus lets teachers scroll long result lists without leaving the summary. */}
    {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
    <section className="planning-feedback-results" aria-label="Applied classes" tabIndex={0}><AppliedClassesSummary groups={groups} onOpenClass={onOpenClass} /></section><div className="planning-feedback-actions">
      <Button variant="outline" onClick={onDone}>Close</Button>
      {onViewPlanner && <Button onClick={onViewPlanner}>View in Planner</Button>}
    </div></>}</div>;
}
