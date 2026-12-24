// Typed access to src/content/site.json. Check the data with npm run content:check.
import siteData from "./site.json";

export type SiteDetails = {
  artist: string;
  email: string;
  instagram: string;
  facebook: string;
  socialHandle: string;
  location: string;
  contactNote: string;
};

export const site = siteData as SiteDetails;
