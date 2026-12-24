/**
 * Duo Bot: the product's name, in one place (DUOBOT.md).
 *
 * This fork merges agentes.chat often, and every merge brings text that names it. Instead of editing those strings
 * (and resolving the same conflicts each time), the name is changed where text leaves for a person.
 *
 * Never changed: addresses (`https://agentes.chat/docs`, `ping@agentes.chat`), and the attribution NOTICE requires
 * (`KEPT_KEYS`), which must keep naming the project and its company.
 */
declare const process: { env: Record<string, string | undefined> } | undefined;

export const BRAND_NAME = "Duo Bot";

/** Where people get this product's source code (AGPL-3.0 section 13). */
export const BRAND_SOURCE_URL = "https://github.com/IADOZERO/duo-bot";

/** The project this one is based on, as its own text writes it. */
export const UPSTREAM_NAME = "agentes.chat";

/**
 * Off under `bun test`: the upstream's own tests expect its name, and run here unchanged to show a merge broke
 * nothing. The brand has tests of its own, on `renameText` and `renameTree` (test/brand.test.ts).
 */
export const BRANDED = !(typeof process !== "undefined" && process?.env.NODE_ENV === "test");

/** Strings that keep the upstream's name, by the end of their key: the About screen's attribution. */
export const KEPT_KEYS: readonly string[] = ["settings.about.basedOn", "settings.about.copyright"];

/**
 * The upstream's name as a word: not inside an address (after `@ . / : -` or a letter, or before a `/`, a letter or
 * a dot that goes on), nor "agentes.chat Cloud", a service of the upstream's own. The character before is captured, not
 * looked behind, for old engines.
 */
const UPSTREAM_WORD = /(^|[^\w@./:-])agentes\.chat(?![\w/]|\.\w| Cloud\b)/g;

/** `text` under this product's name, addresses left as they are. */
export const renameText = (text: string): string =>
  text.includes(UPSTREAM_NAME) ? text.replace(UPSTREAM_WORD, (_, before: string) => before + BRAND_NAME) : text;

const isKept = (path: string) => KEPT_KEYS.some((key) => path === key || path.endsWith(`.${key}`));

/** Every string of a tree of words through `renameText`; `KEPT_KEYS` and other values stay as written. */
export function renameTree<T>(tree: T, path = ""): T {
  if (typeof tree === "string") return (isKept(path) ? tree : renameText(tree)) as T;
  if (Array.isArray(tree)) return tree.map((item, i) => renameTree(item, `${path}.${i}`)) as T;
  // Words live in plain objects: a date, a map or a function goes through as it is.
  if (!tree || typeof tree !== "object" || Object.getPrototypeOf(tree) !== Object.prototype) return tree;
  return Object.fromEntries(
    Object.entries(tree).map(([key, value]) => [key, renameTree(value, path ? `${path}.${key}` : key)]),
  ) as T;
}

export const brandText = (text: string): string => (BRANDED ? renameText(text) : text);
export const brandTree = <T>(tree: T): T => (BRANDED ? renameTree(tree) : tree);
