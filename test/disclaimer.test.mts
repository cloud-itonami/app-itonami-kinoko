// The page must always say what this app may not be used for.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const TEXT = "抽象モデル用です。食用・採取・同定・衛生や健康の判断には使用できません。";
const read = (path: string) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const dist = (file: string) => import(new URL(`../dist/${file}`, import.meta.url).href);

// Just enough DOM to run dist/app.js and read back what a person would see.
class Node {
  kids: Array<Node | string> = [];
  attrs: Record<string, string> = {};
  on: Record<string, (event: unknown) => void> = {};
  className = "";
  append(...kids: Array<Node | string>) { this.kids.push(...kids); }
  replaceChildren(...kids: Array<Node | string>) { this.kids = kids; }
  setAttribute(name: string, value: string) { this.attrs[name] = value; }
  addEventListener(name: string, fn: (event: unknown) => void) { this.on[name] = fn; }
  get textContent(): string { return this.kids.map((k) => (typeof k === "string" ? k : k.textContent)).join(""); }
  set textContent(value: string) { this.kids = [value]; }
}

test("README and app-def carry the notice", async () => {
  assert.ok((await read("README.md")).includes(TEXT));
  const { app } = await dist("app-def.js");
  assert.equal(app.disclaimer, TEXT);
});

test("the page shows the notice outside the tabs, before any script runs", async () => {
  const html = await read("dist/index.html");
  const body = html.slice(html.indexOf("<body>"));
  assert.match(body, new RegExp(`</header><p id="disclaimer" class="disclaimer" role="note">${TEXT}</p>`));
  assert.doesNotMatch(await read("dist/style.css"), /disclaimer[^}]*(display:\s*none|visibility:\s*hidden)/);
  // No script may touch the static notice.
  assert.doesNotMatch(await read("dist/app.js"), /getElementById\("disclaimer"\)|#disclaimer/);
});

test("the about tab repeats the notice", async () => {
  const byId = new Map<string, Node>();
  Object.assign(globalThis, {
    Node,
    document: {
      title: "",
      createElement: () => new Node(),
      createTextNode: (text: string) => text,
      getElementById: (id: string) => byId.get(id) ?? byId.set(id, new Node()).get(id),
    },
  });
  await dist("app.js");
  const about = byId.get("tabs")!.kids.find((k) => (k as Node).textContent === "このアプリ") as Node;
  about.on.click({});
  assert.ok(byId.get("view")!.textContent.includes(TEXT));
});
