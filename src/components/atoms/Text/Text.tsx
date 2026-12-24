import type { ReactNode } from "react";
import styles from "./Text.module.css";

type TextElement = "p" | "span" | "h1" | "h2" | "h3";
type TextSize = "small" | "body" | "display";

type TextProps = {
  as?: TextElement;
  size?: TextSize;
  children: ReactNode;
};

export function Text({ as: Element = "p", size = "body", children }: TextProps) {
  return <Element className={`${styles.text} ${styles[size]}`}>{children}</Element>;
}
