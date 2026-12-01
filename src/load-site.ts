/** Load a site config file (sites/<name>/site.ts) with a runtime shape check. */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Site } from "./types.ts";

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

/** Checks the fields the sim relies on. Plant ids are validated later by checkSite. */
export function isSite(x: unknown): x is Site {
  return (
    isRecord(x) &&
    typeof x.name === "string" &&
    typeof x.zone === "number" &&
    typeof x.widthFt === "number" &&
    typeof x.lengthFt === "number" &&
    Array.isArray(x.plantings) &&
    x.plantings.every(
      (p: unknown) =>
        isRecord(p) && typeof p.plantId === "string" && typeof p.x === "number" && typeof p.y === "number",
    )
  );
}

export async function loadSite(path: string): Promise<Site> {
  const mod: unknown = await import(pathToFileURL(resolve(path)).href);
  const site = isRecord(mod) ? mod.default : undefined;
  if (!isSite(site)) {
    throw new Error(`${path} must have a default export shaped like a Site (name, zone, widthFt, lengthFt, plantings).`);
  }
  return site;
}
