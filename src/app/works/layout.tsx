import type { Metadata } from "next";
import type { ReactNode } from "react";

// Prototype: not indexed until it is approved.
export const metadata: Metadata = {
  title: "Works | Luke DePolo",
  description: "All oil paintings and charcoal drawings by Luke DePolo.",
  robots: { index: false, follow: false },
};

// modal: the detail view shown over the archive when a work is opened from the grid.
export default function WorksLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
