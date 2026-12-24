// Typed access to src/content/works.json. Check the data with npm run content:check.
import worksData from "./works.json";

export type WorkCategory = "painting" | "drawing";

// The page the work came from on Luke's old site.
export type WorkSection = "paintings" | "portfolio" | "drawings";

export type WorkImage = {
  src: string;
  width: number;
  height: number;
};

export type Work = {
  slug: string;
  title: string | null;
  category: WorkCategory;
  section: WorkSection;
  medium: string | null;
  size: string | null;
  year: number | null;
  price: string | null;
  note: string | null;
  isCopy: boolean;
  copyOf: string | null;
  purchaseUrl: string | null;
  image: WorkImage;
  alt: string;
};

export const works = worksData as Work[];
