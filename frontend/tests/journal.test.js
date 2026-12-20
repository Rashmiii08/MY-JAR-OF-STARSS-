import test from "node:test";
import assert from "node:assert/strict";
import { IDBFactory } from "fake-indexeddb";
import { filterStars, samples, shuffledIds } from "../src/collection.js";
import { dateKey, importBackup, readAll, removeEntry, saveEntry } from "../src/journal.js";

const example = {
  title: "April",
  memory: "A little rain.",
  mood: "hopeful",
  date: "2026-04-09",
  time: "",
  color: "#C79FC9",
};
const photo =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7+0+YAAAAASUVORK5CYII=";
const backup = (...entries) => new Blob([JSON.stringify({ format: "my-jar-1", entries })]);

test.beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});

test("Date input follows the device's local day at midnight", () => {
  assert.equal(dateKey(new Date(2026, 2, 1, 0, 1)), "2026-03-01");
});

test("Search combines title, memory text, mood and exact date", () => {
  const filters = { search: " METEOR ", mood: "peaceful", date: "2026-11-22" };
  assert.deepEqual(filterStars(samples, filters), [samples[0]]);
  assert.deepEqual(filterStars(samples, { ...filters, date: "2026-10-22" }), []);
  assert.deepEqual(filterStars(samples, { ...filters, mood: "joyful" }), []);
  assert.equal(filterStars(samples, { ...filters, search: "Moon" })[0].title, "Moon on the terrace");
});

test("Shuffle changes the order, preserves every filtered ID and leaves the source alone", () => {
  const entries = filterStars(samples, { search: "", mood: "peaceful", date: "" });
  const before = entries.map((e) => e.id);
  assert.deepEqual(shuffledIds([]), []);
  assert.deepEqual(shuffledIds(entries.slice(0, 1)), before.slice(0, 1));
  for (let i = 0; i < 20; i++) {
    const ids = shuffledIds(entries);
    assert.notDeepEqual(ids, before);
    assert.deepEqual(new Set(ids), new Set(before));
  }
  assert.deepEqual(
    entries.map((e) => e.id),
    before,
  );
});

test("Real jars start empty, persist edits, sort chronologically and delete by ID", async () => {
  assert.deepEqual(await readAll(), []);
  const april = await saveEntry(example);
  const march = await saveEntry({ ...example, date: "2026-03-31" });
  assert.deepEqual(await readAll(), [april, march]);
  const revised = await saveEntry({ ...example, title: "Revised" }, april);
  assert.equal(revised.id, april.id);
  assert.deepEqual(await readAll(), [revised, march]);
  await removeEntry(revised.id);
  assert.deepEqual(await readAll(), [march]);
});

test("Restore skips duplicates, ignores source IDs and keeps photos on edit until removed", async () => {
  const local = await saveEntry(example);
  const record = { ...example, id: local.id, image: photo };
  assert.equal(await importBackup(backup(record, record, local)), 1);
  assert.equal(await importBackup(backup(record, local)), 0);
  const [restored] = await readAll();
  assert.notEqual(restored.id, local.id);
  assert.equal(restored.image, photo);
  const edit = await saveEntry({ ...example, title: "After rain" }, restored);
  assert.equal(edit.image, photo);
  const cleared = await saveEntry(example, edit, null, true);
  assert.equal(cleared.image, null);
});

test("Invalid backup files are rejected before any write", async () => {
  const good = { ...example, image: null };
  for (const bad of [
    { image: "https://example.org/picture" },
    { date: "2026-02-31" },
    { mood: "unknown" },
    { memory: " " },
    { title: "x".repeat(81) },
  ]) {
    await assert.rejects(importBackup(backup(good, { ...good, ...bad })), /backup/);
  }
  assert.deepEqual(await readAll(), []);
});
