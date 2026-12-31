"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const DRIFT_PIXELS_PER_SECOND = 22;
const RESUME_AFTER_IDLE_MS = 1500;
const SPEED_EASING = 1.5; // how fast the drift speeds up and slows down; higher is quicker
const TURN_PAUSE_MS = 1200; // rest at the top and bottom before turning
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const INPUT_EVENTS = ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"] as const;

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED_MOTION_QUERY);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => true,
  );
}

// The archive drifts slowly while nobody touches it: down to the bottom, a short rest, back up, and down again.
// The speed eases in and out, so starts and turns feel natural.
// Any wheel, touch, click or key pauses it, and so does any scroll the drift did not make (a phone keeps scrolling
// on its own for a few seconds after a flick); it starts again after a short idle time.
// It does not run while a work is open, with reduced motion, or when the visitor presses pause.
export function useAutoDrift() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isPausedByVisitor, setIsPausedByVisitor] = useState(false);
  const lastInputTime = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion || isPausedByVisitor) return;

    let animationFrame = 0;
    let previousTime = performance.now();
    let position = window.scrollY;
    let velocity = 0; // pixels per second; negative is up
    let direction = 1; // 1 down, -1 up
    let restUntil = 0;
    let lastDriftScrollY = -1; // where the drift last put the page
    const noteInput = () => (lastInputTime.current = performance.now());
    // Without this, the drift would start again in the middle of a phone's coasting scroll, and moving the page
    // stops that scroll dead: the stutter on phones.
    const noteVisitorScroll = () => {
      if (Math.abs(window.scrollY - lastDriftScrollY) > 2) noteInput();
    };
    INPUT_EVENTS.forEach((type) => window.addEventListener(type, noteInput, { passive: true }));
    window.addEventListener("scroll", noteVisitorScroll, { passive: true });

    function drift(now: number) {
      const seconds = Math.min(0.1, (now - previousTime) / 1000);
      previousTime = now;
      const isIdle = now - lastInputTime.current > RESUME_AFTER_IDLE_MS;
      const isWorkOpen = document.querySelector("dialog[open]") !== null;

      if (!isIdle || isWorkOpen) {
        // The visitor is in control: follow wherever they leave the page, and start again from rest.
        position = window.scrollY;
        velocity = 0;
      } else {
        const bottom = document.documentElement.scrollHeight - window.innerHeight;
        if (direction === 1 && position >= bottom - 1) {
          direction = -1;
          restUntil = now + TURN_PAUSE_MS;
        } else if (direction === -1 && position <= 0) {
          direction = 1;
          restUntil = now + TURN_PAUSE_MS;
        }
        const targetVelocity = now < restUntil ? 0 : direction * DRIFT_PIXELS_PER_SECOND;
        velocity += (targetVelocity - velocity) * (1 - Math.exp(-SPEED_EASING * seconds));
        position = Math.min(bottom, Math.max(0, position + velocity * seconds));
        window.scrollTo(0, position);
        lastDriftScrollY = window.scrollY;
      }
      animationFrame = requestAnimationFrame(drift);
    }
    animationFrame = requestAnimationFrame(drift);

    return () => {
      cancelAnimationFrame(animationFrame);
      INPUT_EVENTS.forEach((type) => window.removeEventListener(type, noteInput));
      window.removeEventListener("scroll", noteVisitorScroll);
    };
  }, [prefersReducedMotion, isPausedByVisitor]);

  return {
    isDriftAvailable: !prefersReducedMotion,
    isPausedByVisitor,
    togglePause: () => setIsPausedByVisitor((paused) => !paused),
  };
}
