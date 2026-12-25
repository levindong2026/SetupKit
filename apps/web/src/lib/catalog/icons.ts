import fs from "node:fs";
import path from "node:path";

let cachedIconMap: ReadonlyMap<string, string> | null = null;

function resolveIconsDir(): string {
  const candidates = [
    path.resolve(process.cwd(), "public/icons"),
    path.resolve(process.cwd(), "apps/web/public/icons"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(/*turbopackIgnore: true*/ dir)) return dir;
  }
  return "";
}

/**
 * Returns a cached map of catalog app ID -> exact local icon path (/icons/<id>.<ext>).
 * Avoids 404 waterfalls by only emitting paths for files that exist.
 */
export function getLocalIconMap(): ReadonlyMap<string, string> {
  if (cachedIconMap) return cachedIconMap;
  const map = new Map<string, string>();
  const dir = resolveIconsDir();
  if (dir) {
    for (const file of fs.readdirSync(/*turbopackIgnore: true*/ dir)) {
      const parsed = path.parse(file);
      if (
        [".png", ".svg", ".webp", ".ico"].includes(parsed.ext.toLowerCase())
      ) {
        map.set(parsed.name, `/icons/${file}`);
      }
    }
  }
  cachedIconMap = map;
  return map;
}
