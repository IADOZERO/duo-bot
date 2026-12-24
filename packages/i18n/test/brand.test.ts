import { describe, expect, test } from "bun:test";
import { STRINGS } from "../src";
import { BRAND_NAME, KEPT_KEYS, renameText, renameTree, UPSTREAM_NAME } from "../src/brand";
import { LOCALE_CODES } from "../src/locale";

const at = (tree: unknown, key: string): unknown =>
  key.split(".").reduce<unknown>((node, k) => (node as Record<string, unknown> | undefined)?.[k], tree);

const leaves = (node: unknown, path = ""): [string, string][] =>
  typeof node === "string"
    ? [[path, node]]
    : node && typeof node === "object"
      ? Object.entries(node).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k))
      : [];

describe("Duo Bot's name", () => {
  test("the upstream's name becomes ours as a word", () => {
    expect(renameText("Welcome to agentes.chat")).toBe(`Welcome to ${BRAND_NAME}`);
    expect(renameText("agentes.chat is ready. Open agentes.chat.")).toBe("Duo Bot is ready. Open Duo Bot.");
    expect(renameText("O agentes.chat não abriu")).toBe("O Duo Bot não abriu");
  });

  test("the upstream's own hosted service keeps its name", () => {
    expect(renameText("Sign in to agentes.chat Cloud")).toBe("Sign in to agentes.chat Cloud");
  });

  test("an address stays as written", () => {
    for (const address of [
      "https://agentes.chat/docs/memory",
      "https://agentes.chat",
      "ping@agentes.chat",
      "app.agentes.chat",
      "agentes.chat/install",
      "/Applications/agentes.chat.app",
      "ghcr.io/agentes-chat/agentes",
    ])
      expect(renameText(address)).toBe(address);
  });

  // NOTICE, AGPL-3.0 section 7(b): the About screen must keep this line. A merge that renames the key fails here.
  test("the attribution NOTICE requires is kept in every language", async () => {
    const notice = await Bun.file(new URL("../../../NOTICE", import.meta.url)).text();
    const owner = /Based on agentes\.chat by (.+) \(https:\/\/agentes\.chat\)/.exec(notice)?.[1];
    expect(owner).toBeTruthy();
    expect(at(STRINGS.en, "settings.about.basedOn")).toBe(`Based on <site>agentes.chat</site> by ${owner}`);
    for (const code of LOCALE_CODES) {
      const branded = renameTree(STRINGS[code]);
      const line = at(branded, "settings.about.basedOn") ?? at(STRINGS.en, "settings.about.basedOn");
      expect(line).toContain(UPSTREAM_NAME);
      expect(line).toContain(owner as string);
      for (const key of KEPT_KEYS) expect(at(branded, key)).toEqual(at(STRINGS[code], key));
    }
  });

  test("no other string of the apps still names the upstream", () => {
    for (const code of LOCALE_CODES) {
      const left = leaves(renameTree(STRINGS[code])).filter(
        ([path, text]) => !KEPT_KEYS.includes(path) && /(^|[^\w@./:-])agentes\.chat(?![\w/]|\.\w| Cloud\b)/.test(text),
      );
      expect(left).toEqual([]);
    }
  });
});
