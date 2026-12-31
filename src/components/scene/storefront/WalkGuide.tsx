"use client";

import { useEffect } from "react";
import styles from "./WalkGuide.module.css";
import type { WalkInput } from "./StorefrontWalk";

type Row = { keys: string[][]; text: string };

// One row per control. Each inner list is one choice of keys, shown as keycaps; choices are joined by "or".
const rowsByInput: Record<WalkInput, Row[]> = {
  keys: [
    {
      keys: [
        ["↑", "↓"],
        ["W", "S"],
      ],
      text: "Walk forward and back",
    },
    { keys: [["←", "→"]], text: "Turn left and right" },
    { keys: [["A", "D"]], text: "Step sideways" },
    { keys: [["Shift"]], text: "Run" },
    { keys: [["Click"]], text: "Open a painting" },
  ],
  tap: [
    { keys: [["Tap the floor"]], text: "Walk there" },
    { keys: [["Drag"]], text: "Look around" },
    { keys: [["Tap a painting"]], text: "Walk to it, tap again to open it" },
  ],
};

type WalkGuideProps = { input: WalkInput; isOpen: boolean; onClose: () => void; onOpen: () => void };

// How to walk the room: a card on arrival, closed with its button, Escape or your first step,
// and a small button to bring it back.
export function WalkGuide({ input, isOpen, onClose, onOpen }: WalkGuideProps) {
  useEffect(() => {
    if (!isOpen) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return (
      <button type="button" className={styles.reopen} onClick={onOpen}>
        How to walk
      </button>
    );
  }

  return (
    <aside className={styles.guide} aria-labelledby="walk-guide-title">
      <p className={styles.eyebrow}>Before you go in</p>
      <h2 id="walk-guide-title" className={styles.title}>
        Walk the gallery
      </h2>
      <ul className={styles.rows}>
        {rowsByInput[input].map((row) => (
          <li key={row.text} className={styles.row}>
            <span className={styles.keys}>
              {row.keys.map((choice, choiceIndex) => (
                <span key={choice.join()} className={styles.choice}>
                  {choiceIndex > 0 && <span className={styles.or}>or</span>}
                  {choice.map((key) => (
                    <kbd key={key} className={styles.key}>
                      {key}
                    </kbd>
                  ))}
                </span>
              ))}
            </span>
            <span className={styles.text}>{row.text}</span>
          </li>
        ))}
      </ul>
      <p className={styles.note}>The arrows at the bottom step from painting to painting.</p>
      <button type="button" className={styles.start} onClick={onClose}>
        Start walking
      </button>
    </aside>
  );
}
