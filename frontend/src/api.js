const API_URL =
  import.meta.env?.MODE === "portable"
    ? ""
    : (import.meta.env?.VITE_API_URL || "").trim().replace(/\/+$/, "");
export const localOnly = !API_URL;

async function handleResponse(res) {
  const contentType = res.headers.get("content-type") || "";
  const body = contentType.includes("application/json") ? await res.json() : null;

  if (!res.ok) {
    const message =
      (body && body.error) ||
      (body && body.errors && Object.values(body.errors)[0]) ||
      "Something went wrong. Please try again.";
    const error = new Error(message);
    error.errors = body && body.errors;
    error.status = res.status;
    throw error;
  }
  if (body === null) throw new Error("The journal server did not return a valid response.");
  return body;
}

export function resolveImageUrl(path) {
  if (!path) return null;
  return localOnly ? path : `${API_URL}${path}`;
}

export async function fetchMemories() {
  const res = await fetch(`${API_URL}/memories`);
  return handleResponse(res);
}

export async function fetchMemory(id) {
  const res = await fetch(`${API_URL}/memories/${id}`);
  return handleResponse(res);
}

export async function fetchRandomMemory() {
  const res = await fetch(`${API_URL}/memories/random`);
  return handleResponse(res);
}

export async function searchMemories(query) {
  const res = await fetch(`${API_URL}/memories/search?q=${encodeURIComponent(query)}`);
  return handleResponse(res);
}

export async function filterMemories({ mood, date, dateFrom, dateTo }) {
  const params = new URLSearchParams();
  if (mood) params.set("mood", mood);
  if (date) params.set("date", date);
  if (dateFrom) params.set("date_from", dateFrom);
  if (dateTo) params.set("date_to", dateTo);
  const res = await fetch(`${API_URL}/memories/filter?${params.toString()}`);
  return handleResponse(res);
}

export async function createMemory(formData) {
  const res = await fetch(`${API_URL}/memories`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(res);
}

export async function updateMemory(id, formData) {
  const res = await fetch(`${API_URL}/memories/${id}`, {
    method: "PUT",
    body: formData,
  });
  return handleResponse(res);
}

export async function deleteMemory(id) {
  const res = await fetch(`${API_URL}/memories/${id}`, {
    method: "DELETE",
  });
  return handleResponse(res);
}

export const MOODS = [
  { value: "joyful", label: "Joyful", emoji: "\u2600\ufe0f" },
  { value: "grateful", label: "Grateful", emoji: "\ud83c\udf3c" },
  { value: "peaceful", label: "Peaceful", emoji: "\ud83c\udf19" },
  { value: "excited", label: "Excited", emoji: "\u2728" },
  { value: "loved", label: "Loved", emoji: "\ud83e\udd8b" },
  { value: "proud", label: "Proud", emoji: "\ud83c\udf1f" },
  { value: "nostalgic", label: "Nostalgic", emoji: "\ud83e\udeb6" },
  { value: "hopeful", label: "Hopeful", emoji: "\ud83c\udf31" },
];

export const STAR_COLORS = [
  { value: "#E8A798", label: "Rosewood" },
  { value: "#D9A441", label: "Marigold" },
  { value: "#8FA998", label: "Sage" },
  { value: "#8CA0C4", label: "Periwinkle" },
  { value: "#C79FC9", label: "Lilac" },
  { value: "#E0C36B", label: "Honey" },
];
