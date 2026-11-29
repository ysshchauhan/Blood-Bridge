// src/components/VisitorCounter.jsx — MOCK VERSION (no GSAP, just works)
import React, { useEffect, useRef } from "react";

const VisitorCounter = () => {
  const countRef = useRef(null);

  useEffect(() => {
    const target = 1247;
    const duration = 2000; // ms
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      current = Math.min(Math.round(increment * step), target);

      if (countRef.current) {
        countRef.current.textContent = current.toLocaleString("en-IN");
      }

      if (step >= steps) clearInterval(interval);
    }, duration / steps);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center gap-1 px-4 py-2">
      <div className="flex items-center gap-2 text-red-400 text-sm font-semibold uppercase tracking-widest">
        <span role="img" aria-label="blood drop">🩸</span>
        Total Visitors
      </div>
      <div
        ref={countRef}
        className="text-3xl font-extrabold text-white tabular-nums"
      >
        0
      </div>
    </div>
  );
};

export default VisitorCounter;