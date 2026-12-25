"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/**
 * Subtle count-up for derived catalog counts.
 * Renders the exact target value on SSR and under prefers-reduced-motion.
 */
export function NumberTicker({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reduced || value <= 0) {
      setDisplay(value);
      return;
    }
    const start = Math.max(0, Math.round(value * 0.72));
    setDisplay(start);
    const controls = animate(start, value, {
      duration: 0.45,
      ease: "easeOut",
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, reduced]);

  return <span className={className}>{display}</span>;
}
