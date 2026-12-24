/**
 * Puts Duo Bot's name and pictures on the built web app: the files that hold no translated string (pages, manifest,
 * service worker, icons). Runs in deploy/duobot/Dockerfile over the upstream's build, so none of those files is
 * edited in the repository. `bun overlay.ts <app root> <assets>`
 */
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [root = "/app", assets = join(import.meta.dir, "assets")] = process.argv.slice(2);
const dist = join(root, "apps/web/dist");
const { renameText, BRAND_NAME } = await import(join(root, "packages/i18n/src/brand.ts"));
const { compressDist } = await import(join(root, "apps/web/scripts/compress-dist.ts"));

// A picture whose place no longer exists means the upstream renamed it, and its own would show: fail, don't guess.
const pictures = (readdirSync(assets, { recursive: true, withFileTypes: true }) as import("node:fs").Dirent[])
  .filter((f) => f.isFile())
  .map((f) => join(f.parentPath, f.name).slice(assets.length + 1));
const missing = pictures.filter((name) => !existsSync(join(dist, name)));
if (missing.length) throw new Error(`The build has no ${missing.join(", ")}: update deploy/duobot/make-assets.py`);
cpSync(assets, dist, { recursive: true });

const pages = readdirSync(dist).filter((name) => name.endsWith(".html"));
for (const name of [...pages, "manifest.webmanifest", "sw.js"]) {
  const path = join(dist, name);
  const text = renameText(readFileSync(path, "utf8"))
    .replaceAll("https://app.agentes.chat/og.png", "/og.png")
    .replace(/(<meta (?:property|name)="(?:og|twitter):image:alt" content=")[^"]*/g, `$1${BRAND_NAME}`);
  if (/(^|[^\w@./:-])agentes\.chat(?![\w/]|\.\w| Cloud\b)/.test(text))
    throw new Error(`${name} still names the upstream`);
  writeFileSync(path, text);
}

// The compressed copies the server prefers were made from the files before: made again, for the changed ones only.
const changed = ["manifest.webmanifest", "sw.js", "favicon.svg"];
for (const name of changed) for (const ext of ["br", "gz"]) rmSync(join(dist, `${name}.${ext}`), { force: true });
const again = join(dist, ".duobot");
for (const name of changed) cpSync(join(dist, name), join(again, name));
await compressDist(again);
for (const name of readdirSync(again)) if (/\.(br|gz)$/.test(name)) cpSync(join(again, name), join(dist, name));
rmSync(again, { recursive: true });
console.log(`${BRAND_NAME}: ${pictures.length} pictures, ${pages.length + 2} files renamed`);
