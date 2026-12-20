import * as api from "./api.js";

export function dateKey(date = new Date()) {
  const two = (n) => String(n).padStart(2, "0");
  return [date.getFullYear(), two(date.getMonth() + 1), two(date.getDate())].join("-");
}

export function dateLabel(day, format = { day: "numeric", month: "short", year: "numeric" }) {
  return new Date(day + "T12:00").toLocaleDateString("en-GB", format);
}

export function timeLabel(time) {
  return new Date("2000-01-01T" + time).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function newestFirst(a, b) {
  return b.date.localeCompare(a.date) || b.id - a.id;
}

// Resolve writes only once the transaction commits (a full disk may fail at commit).
async function transaction(mode, action) {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open("my-jar-of-stars", 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore("stars", { keyPath: "id", autoIncrement: true });
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("stars", mode);
      tx.onabort = () => reject(tx.error || new Error("The journal could not be updated."));
      tx.oncomplete = () => resolve(request?.result);
      const request = action(tx.objectStore("stars"));
    });
  } finally {
    db.close();
  }
}

export async function readAll() {
  const entries = api.localOnly
    ? await transaction("readonly", (s) => s.getAll())
    : await api.fetchMemories();
  return entries.sort(newestFirst);
}

export function asDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Couldn’t read this photo. Try another one."));
    reader.readAsDataURL(file);
  });
}

export async function saveEntry(fields, original, photo, removePhoto) {
  if (!api.localOnly) {
    const body = new FormData();
    Object.entries(fields).forEach(([key, value]) => body.set(key, value));
    if (photo) body.set("image", photo);
    else if (removePhoto) body.set("remove_image", "true");
    return original ? api.updateMemory(original.id, body) : api.createMemory(body);
  }
  const image = photo ? await asDataUrl(photo) : removePhoto ? null : (original?.image ?? null);
  const record = { ...original, ...fields, image };
  const id = await transaction("readwrite", (s) => (original ? s.put(record) : s.add(record)));
  return { ...record, id };
}

export function removeEntry(id) {
  return api.localOnly ? transaction("readwrite", (s) => s.delete(id)) : api.deleteMemory(id);
}

export function saveBackup(entries) {
  const json = JSON.stringify({ format: "my-jar-1", entries });
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  link.href = url;
  link.download = "my-stars-" + dateKey() + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function validEntry(m) {
  return (
    m &&
    typeof m.title === "string" &&
    m.title.trim() &&
    m.title.length <= 80 &&
    typeof m.memory === "string" &&
    m.memory.trim() &&
    m.memory.length <= 2000 &&
    typeof m.date === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(m.date) &&
    dateKey(new Date(m.date + "T12:00")) === m.date &&
    typeof m.time === "string" &&
    (!m.time || /^([01]\d|2[0-3]):[0-5]\d$/.test(m.time)) &&
    api.MOODS.some((x) => x.value === m.mood) &&
    api.STAR_COLORS.some((x) => x.value === m.color) &&
    (m.image === null ||
      (typeof m.image === "string" &&
        m.image.length <= 11200000 &&
        /^data:image\/(jpeg|png|webp|gif);base64,[a-zA-Z0-9+/]+=*$/.test(m.image)))
  );
}

export async function importBackup(file) {
  if (!api.localOnly) throw new Error("Restore is available for browser jars only.");
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    /* handled below */
  }
  if (data?.format !== "my-jar-1" || !Array.isArray(data.entries) || !data.entries.every(validEntry)) {
    throw new Error("Choose an unedited JSON backup from My Jar of Stars.");
  }
  const clean = ({ title, memory, date, time, mood, color, image }) => ({
    title,
    memory,
    date,
    time,
    mood,
    color,
    image,
  });
  let added = 0;
  await transaction("readwrite", (store) => {
    const request = store.getAll();
    request.onsuccess = () => {
      const keys = new Set(request.result.map((m) => JSON.stringify(clean(m))));
      for (const entry of data.entries) {
        const key = JSON.stringify(clean(entry));
        if (keys.has(key)) continue;
        keys.add(key);
        store.add(clean(entry));
        added++;
      }
    };
    return request;
  });
  return added;
}

export function errorText(error) {
  if (error?.name === "QuotaExceededError")
    return "This browser is out of space. Try a smaller photo or free up storage.";
  if (!api.localOnly && error instanceof TypeError)
    return "Can’t reach the journal server. Check your connection and try again.";
  if (api.localOnly && error?.name !== "Error")
    return "Browser storage is unavailable. Allow site data and try again.";
  return error?.message || "Couldn’t open your jar. Please try again.";
}
