"use client";
import { useEffect, useRef } from "react";
import { CircleCheck } from "lucide-react";
import { Button, Progress } from "@/src/design-system";
import "./planning-application-feedback.css";

export function PlanningApplicationFeedback({ isApplying, progress, applyingTitle, applyingDescription, successTitle, successMessage, onDone, onViewPlanner }: {
  isApplying: boolean; progress: number; applyingTitle: string; applyingDescription: string; successTitle: string; successMessage: string; onDone: () => void; onViewPlanner?: () => void;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (isApplying) titleRef.current?.focus(); else doneRef.current?.focus(); }, [isApplying]);
  return <div className="planning-feedback" aria-busy={isApplying}><div className="planning-feedback-group">
    {!isApplying && <CircleCheck className="planning-feedback-icon" size={48} aria-hidden="true" />}
    <h2 ref={titleRef} tabIndex={isApplying ? -1 : undefined}>{isApplying ? applyingTitle : successTitle}</h2>
    <p role={isApplying ? undefined : "status"}>{isApplying ? applyingDescription : successMessage}</p>
    {isApplying ? <><Progress label={applyingTitle} value={progress} /><span className="planning-feedback-percent" aria-hidden="true">{Math.round(progress)}%</span></> : <div className="planning-feedback-actions">
      {onViewPlanner && <Button variant="outline" onClick={onViewPlanner}>View in Planner</Button>}
      <Button ref={doneRef} onClick={onDone}>Done</Button>
    </div>}
  </div></div>;
}
