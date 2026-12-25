"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import type { Work } from "@/content/works";
import { tokens } from "@/styles/tokens";
import type { ScreenRect } from "../HangingPainting";
import styles from "./PaintingDetail.module.css";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const GROW_DURATION_MS = 900;
const LINE_DURATION_MS = 800;
const LINE_START_DELAY_MS = 450;
const LINE_STAGGER_MS = 70;
const CLOSE_DURATION_MS = Number.parseInt(tokens.duration.slow, 10);

type PaintingDetailProps = {
  work: Work | null;
  originRect: ScreenRect | null;
  onClosed: () => void;
};

// With no origin (opened from the keyboard or a link), grow from a small box in the middle.
function centreRect(): ScreenRect {
  const insetX = window.innerWidth * 0.3;
  const insetY = window.innerHeight * 0.3;
  return { top: insetY, right: insetX, bottom: insetY, left: insetX };
}

function toInset(rect: ScreenRect) {
  return `inset(${rect.top}px ${rect.right}px ${rect.bottom}px ${rect.left}px)`;
}

// Each line slides up out of its own mask.
function Line({ children }: { children: ReactNode }) {
  return (
    <span className={styles.lineMask}>
      <span className={styles.line} data-line>
        {children}
      </span>
    </span>
  );
}

// The detail view: a full-screen sheet that grows out of the painting, with the large image and its details.
// A native <dialog>: focus stays inside, Escape closes it, and focus returns to what opened it.
export function PaintingDetail({ work, originRect, onClosed }: PaintingDetailProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isClosing = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !work) return;
    isClosing.current = false;
    if (!dialog.open) dialog.showModal();
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    const grow = dialog.animate(
      [{ clipPath: toInset(originRect ?? centreRect()) }, { clipPath: "inset(0px 0px 0px 0px)" }],
      { duration: GROW_DURATION_MS, easing: tokens.easing.standard },
    );
    const lines = Array.from(dialog.querySelectorAll<HTMLElement>("[data-line]")).map((line, index) =>
      line.animate([{ transform: "translateY(110%)" }, { transform: "translateY(0)" }], {
        duration: LINE_DURATION_MS,
        delay: LINE_START_DELAY_MS + index * LINE_STAGGER_MS,
        easing: tokens.easing.enter,
        fill: "backwards",
      }),
    );
    return () => [grow, ...lines].forEach((animation) => animation.cancel());
  }, [work, originRect]);

  const requestClose = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || isClosing.current) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      dialog.close();
      return;
    }
    isClosing.current = true;
    const shrink = dialog.animate(
      [{ clipPath: "inset(0px 0px 0px 0px)" }, { clipPath: toInset(originRect ?? centreRect()) }],
      { duration: CLOSE_DURATION_MS, easing: tokens.easing.exit, fill: "forwards" },
    );
    shrink.onfinish = () => {
      dialog.close();
      shrink.cancel();
    };
  }, [originRect]);

  const details = work ? [work.medium, work.size, work.year ? String(work.year) : null].filter(Boolean) : [];
  const title = work ? (work.title ?? work.alt) : "";
  const canBuy = Boolean(work?.price && work.purchaseUrl);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="painting-detail-title"
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClose={onClosed}
    >
      {work && (
        <div className={styles.sheet}>
          <button type="button" className={styles.close} onClick={requestClose}>
            Close
          </button>
          <div className={styles.imageArea}>
            <Image
              className={styles.image}
              src={work.image.src}
              width={work.image.width}
              height={work.image.height}
              alt={work.alt}
              sizes="(max-width: 48rem) 100vw, 55vw"
              loading="eager"
            />
          </div>
          <div className={styles.text}>
            <h2 id="painting-detail-title" className={styles.title}>
              <Line>{title}</Line>
            </h2>
            {work.isCopy && (
              <p className={styles.muted}>
                <Line>{work.copyOf ? `Copy of ${work.copyOf}` : "Copy"}</Line>
              </p>
            )}
            {details.map((detail) => (
              <p key={detail} className={styles.muted}>
                <Line>{detail}</Line>
              </p>
            ))}
            {work.price && (
              <p className={styles.price}>
                <Line>{work.price}</Line>
              </p>
            )}
            {canBuy && (
              <p>
                <Line>
                  <a className={styles.buy} href={work.purchaseUrl ?? undefined} target="_blank" rel="noopener noreferrer">
                    Buy this painting<span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </Line>
              </p>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
