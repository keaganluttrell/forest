import type { SiteInput } from "../../src/adapters/sites/load-site.ts";

/** A valid site with plantings and no paddocks or herds. */
const site: SiteInput = {
  name: "Plants only",
  description: "Test fixture: no livestock.",
  zone: 7.5,
  widthFt: 40,
  lengthFt: 40,
  plantings: [{ plantId: "pawpaw", x: 20, y: 20 }],
};

export default site;
