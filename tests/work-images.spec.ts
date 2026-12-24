import { expect, test } from "@playwright/test";
import worksData from "../src/content/works.json";

// Every work image is served by the built site as a JPEG.
// When work pages exist, add one load test for each page here.
for (const work of worksData) {
  test(`image for "${work.slug}" is served`, async ({ request }) => {
    const response = await request.get(work.image.src);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/jpeg");
  });
}
