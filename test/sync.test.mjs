// Run: node test/sync.test.mjs
// Tests the merge code in index.html and the sync worker in worker/index.js.
import fs from "node:fs";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import os from "node:os";
import path from "node:path";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const cut = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); assert(i >= 0 && j > i, a); return html.slice(i, j); };
const code = [
  'const COLORS = ["default", "sage", "sky", "lilac", "sand", "rose", "mist"];',
  "const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);",
  cut("const str = v =>", "/* ---------- storage"),
  cut("// <merge>", "// </merge>"),
  "return { mergeLists, normalize };",
].join("\n");
const { mergeLists, normalize } = new Function(code)();

const L = (title, secs, extra = {}) => normalize("L1", { title, createdAt: 1, updatedAt: extra.u || 1, color: extra.color, sections: secs.map(([id, t, items]) => ({ id, title: t, items: items.map(([iid, text, done]) => ({ id: iid, text, done: !!done })) })) });
const view = l => l.sections.map(s => `${s.id}:${s.items.map(i => i.text + (i.done ? "✓" : "")).join(",")}`).join(" | ");
let n = 0;
const t = (name, fn) => { fn(); n++; console.log("ok -", name); };

const base = L("Shop", [["s1", "Produce", [["a", "apples"], ["b", "bananas"]]], ["s2", "Dairy", [["c", "milk"]]]]);

t("edits to different items both survive", () => {
  const me = structuredClone(base); me.sections[0].items[0].done = true;
  const them = structuredClone(base); them.sections[1].items[0].text = "oat milk";
  const m = mergeLists(base, me, them);
  assert.equal(view(m), "s1:apples✓,bananas | s2:oat milk");
});
t("items added on both sides are both kept", () => {
  const me = structuredClone(base); me.sections[0].items.push({ id: "d", text: "pears", done: false });
  const them = structuredClone(base); them.sections[0].items.push({ id: "e", text: "plums", done: false });
  const m = mergeLists(base, me, them);
  assert.deepEqual(m.sections[0].items.map(i => i.text).sort(), ["apples", "bananas", "pears", "plums"]);
  assert.equal(mergeLists(base, them, me).sections[0].items.length, 4);
});
t("a delete on one side sticks, an edit elsewhere stays", () => {
  const me = structuredClone(base); me.sections[0].items.splice(1, 1);
  const them = structuredClone(base); them.sections[0].items[0].text = "green apples";
  assert.equal(view(mergeLists(base, me, them)), "s1:green apples | s2:milk");
});
t("a stale copy cannot bring a deleted item back", () => {
  const them = structuredClone(base); them.sections[0].items.splice(1, 1);
  const me = structuredClone(base); // unchanged since base
  assert.equal(view(mergeLists(base, me, them)), "s1:apples | s2:milk");
});
t("both edit the same item: this phone wins, nothing crashes", () => {
  const me = structuredClone(base); me.sections[1].items[0].text = "mine";
  const them = structuredClone(base); them.sections[1].items[0].text = "theirs";
  assert.equal(mergeLists(base, me, them).sections[1].items[0].text, "mine");
  assert.equal(mergeLists(base, structuredClone(base), them).sections[1].items[0].text, "theirs");
});
t("an item moved to another section on one side", () => {
  const them = structuredClone(base); const [it] = them.sections[0].items.splice(1, 1); them.sections[1].items.push(it);
  assert.equal(view(mergeLists(base, structuredClone(base), them)), "s1:apples | s2:milk,bananas");
  const me = structuredClone(base); me.sections[0].items[0].done = true;
  assert.equal(view(mergeLists(base, me, them)), "s1:apples✓ | s2:milk,bananas");
});
t("deleting a section on one side moves new items from the other side into a kept section", () => {
  const me = structuredClone(base); me.sections.splice(1, 1);
  const them = structuredClone(base); them.sections[1].items.push({ id: "f", text: "eggs", done: false });
  const m = mergeLists(base, me, them);
  assert.equal(m.sections.length, 1);
  assert.deepEqual(m.sections[0].items.map(i => i.text), ["apples", "bananas", "eggs"]);
});
t("new section from the other side is added in place", () => {
  const them = structuredClone(base); them.sections.push({ id: "s3", title: "Bakery", collapsed: false, doneOpen: false, items: [{ id: "g", text: "bread", done: false }] });
  assert.equal(view(mergeLists(base, structuredClone(base), them)), "s1:apples,bananas | s2:milk | s3:bread");
});
t("title, color, pin follow whoever changed them", () => {
  const me = structuredClone(base); me.title = "Groceries";
  const them = structuredClone(base); them.color = "sky"; them.pinned = true;
  const m = mergeLists(base, me, them);
  assert.deepEqual([m.title, m.color, m.pinned], ["Groceries", "sky", true]);
});
t("reordering on one side is kept", () => {
  const them = structuredClone(base); them.sections[0].items.reverse();
  assert.equal(view(mergeLists(base, structuredClone(base), them)), "s1:bananas,apples | s2:milk");
});
t("no base (first join of a list already on this phone) gives the union", () => {
  const me = structuredClone(base); me.sections[0].items.push({ id: "z", text: "local only", done: false });
  const m = mergeLists(null, me, base);
  assert.equal(m.sections[0].items.length, 3);
});
t("merging identical copies changes nothing", () => {
  assert.equal(view(mergeLists(base, structuredClone(base), structuredClone(base))), view(base));
});
t("both sides keep converging: merge is stable when repeated", () => {
  const me = structuredClone(base); me.sections[0].items[0].done = true; me.sections[0].items.push({ id: "d", text: "pears", done: false });
  const them = structuredClone(base); them.sections[1].items.splice(0, 1); them.sections[1].items.push({ id: "e", text: "eggs", done: false });
  const m1 = mergeLists(base, me, them);
  const m2 = mergeLists(m1, m1, m1);
  assert.equal(view(m1), view(m2));
});

/* ---- worker ---- */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "w-"));
fs.copyFileSync(new URL("../worker/index.js", import.meta.url), path.join(tmp, "worker.mjs"));
const { default: worker, SharedList } = await import(pathToFileURL(path.join(tmp, "worker.mjs")));
const objects = new Map();
const env = { LISTS: {
  idFromName: n => n,
  get: n => { if (!objects.has(n)) { const data = new Map(); let alarm = null; objects.set(n, { alarm: () => alarm, obj: new SharedList({ storage: {
    get: async k => data.get(k), put: async (k, v) => { if (typeof k === "object") for (const [a, b] of Object.entries(k)) data.set(a, b); else data.set(k, v); },
    setAlarm: async t => { alarm = t; }, deleteAll: async () => data.clear() } }) }); } return objects.get(n).obj; } } };
const call = (method, p, body) => worker.fetch(new Request("https://x.test" + p, { method, body: body && JSON.stringify(body) }), env);
const ID = "abcdefghijklmnopqrstuvwx";
await (async () => {
  assert.equal((await call("GET", "/s/" + ID)).status, 404);
  assert.equal((await call("GET", "/s/short")).status, 404);
  const list = { id: "L1", sections: [] };
  assert.equal((await call("PUT", "/s/" + ID, { baseRev: 0, list })).status, 200);
  assert.equal((await call("PUT", "/s/" + ID, { baseRev: 0, list })).status, 409);
  const g = await (await call("GET", "/s/" + ID)).json();
  assert.equal(g.rev, 1); assert.equal(g.list.id, "L1");
  const same = await (await call("GET", `/s/${ID}?rev=1`)).json();
  assert.deepEqual(same, { rev: 1 });
  const r2 = await call("PUT", "/s/" + ID, { baseRev: 1, list: { ...list, title: "x" } });
  assert.equal((await r2.json()).rev, 2);
  assert.equal((await call("PUT", "/s/" + ID, { baseRev: 2, list: "no" })).status, 400);
  assert.equal((await call("PUT", "/s/" + ID, { baseRev: 2, list: { ...list, pad: "x".repeat(300000) } })).status, 413);
  assert.ok(objects.get(ID).alarm() > Date.now());
  assert.equal((await call("OPTIONS", "/s/" + ID)).status, 204);
  n++; console.log("ok - worker");
})();
console.log(`${n} passed`);
