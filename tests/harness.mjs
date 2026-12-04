// Loads index.js the way YesPlayMusic 3.x does, with a stand-in for its host global,
// so the plugin can be tested from Node (22+) offline or against the real Bilibili.
import { readFile, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { SourceTextModule, createContext } from "node:vm";
import { createHash } from "node:crypto";

const dir = fileURLToPath(new URL("..", import.meta.url));

export async function load({ storage = new Map(), onPrompt = () => {}, fetch: fetchImpl = fetch, settings = {}, webSignIn, main } = {}) {
  const locale = JSON.parse(await readFile(join(dir, "locales/zh-CN.json"), "utf8").catch(() => "{}"));
  const openedUrls = [];
  const invalidated = [];
  const host = {
    platform: process.platform,
    arch: process.arch,
    dir,
    dataDir: await mkdtemp(join(tmpdir(), "ypm-bili-")),
    pid: process.pid,
    storage: {
      get: (k) => (storage.has(k) ? structuredClone(storage.get(k)) : null),
      set: (k, v) => void storage.set(k, structuredClone(v)),
      remove: (k) => void storage.delete(k),
    },
    cache: {
      invalidate: (paths) => void invalidated.push(paths ?? null),
    },
    setting: (key) => settings[key] ?? "",
    ...(webSignIn ? { webSignIn } : {}),
    t: (text) => locale[text] ?? text,
    language: () => "zh-CN",
    crypto: { md5: (s) => createHash("md5").update(s).digest("hex") },
    openURL: (u) => void openedUrls.push(u),
    signInPrompt: onPrompt,
  };
  const source = await readFile(main || join(dir, "index.js"), "utf8");
  const mod = new SourceTextModule(source, {
    identifier: "index.js",
    context: createContext({ URL, URLSearchParams, TextEncoder, TextDecoder, AbortController, AbortSignal, fetch: fetchImpl, setTimeout, clearTimeout, console, host, structuredClone }),
  });
  await mod.link(() => { throw new Error("plugins import nothing"); });
  await mod.evaluate();
  return { api: mod.namespace, storage, host, openedUrls, invalidated };
}
