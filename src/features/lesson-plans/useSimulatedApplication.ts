"use client";
import { useEffect, useRef, useState } from "react";

export function useSimulatedApplication() {
  const [isApplying, setIsApplying] = useState(false);
  const [progress, setProgress] = useState(0);
  const running = useRef(false);
  const timers = useRef<{ interval?: number; completion?: number }>({});
  useEffect(() => () => { window.clearInterval(timers.current.interval); window.clearTimeout(timers.current.completion); running.current = false; }, []);
  function start(task: () => void) {
    if (running.current) return;
    running.current = true;
    setIsApplying(true);
    setProgress(0);
    const started = performance.now();
    timers.current.interval = window.setInterval(() => setProgress(Math.min(99, (performance.now() - started) / 3000 * 100)), 100);
    timers.current.completion = window.setTimeout(() => {
      window.clearInterval(timers.current.interval);
      setProgress(100);
      try { task(); } finally { running.current = false; setIsApplying(false); }
    }, 3000);
  }
  return { isApplying, progress, start, isRunning: () => running.current };
}
