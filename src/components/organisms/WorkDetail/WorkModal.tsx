"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import styles from "./WorkModal.module.css";

type WorkModalProps = {
  headingId: string;
  children: ReactNode;
  // Without onClose, closing goes back in history (the archive). The wall passes its own.
  onClose?: () => void;
};

// The detail view over the archive, opened without a page load.
// A native <dialog>: focus stays inside and Escape closes it. Closing goes back to the archive.
export function WorkModal({ headingId, children, onClose }: WorkModalProps) {
  const router = useRouter();
  const close = onClose ?? (() => router.back());
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // Focus the dialog itself, not the Close button, so nothing is outlined until the keyboard is used.
    dialog.focus();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      tabIndex={-1}
      aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <button type="button" className={styles.close} onClick={close}>
        Close
      </button>
      {children}
    </dialog>
  );
}
