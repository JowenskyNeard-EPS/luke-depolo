"use client";

import { useEffect, useState } from "react";
import styles from "./FpsMeter.module.css";

// Spike only: shows frames per second, averaged over each second, and the lowest second so far.
export function FpsMeter() {
  const [reading, setReading] = useState({ current: 0, lowest: 0 });

  useEffect(() => {
    let frameCount = 0;
    let secondStart = performance.now();
    let lowest = Infinity;
    let animationFrame = 0;

    function countFrame(now: number) {
      frameCount += 1;
      if (now - secondStart >= 1000) {
        const current = Math.round((frameCount * 1000) / (now - secondStart));
        // Skip the first two seconds while textures load.
        if (now > 2500) lowest = Math.min(lowest, current);
        setReading({ current, lowest: lowest === Infinity ? current : lowest });
        frameCount = 0;
        secondStart = now;
      }
      animationFrame = requestAnimationFrame(countFrame);
    }
    animationFrame = requestAnimationFrame(countFrame);
    return () => cancelAnimationFrame(animationFrame);
  }, []);

  return (
    <output className={styles.meter} aria-live="off">
      {reading.current} fps · lowest {reading.lowest}
    </output>
  );
}
