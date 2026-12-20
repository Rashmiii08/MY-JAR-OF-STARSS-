export const prompts = [
  "What made you smile when nobody was watching?",
  "Which ordinary part of today would you love to replay?",
  "Who made your day a little easier?",
  "What sound would bring you straight back to this moment?",
  "What did you try even though you were nervous?",
  "When did you last laugh so hard you couldn’t speak?",
  "What’s something you can do now that once felt impossible?",
  "Which place felt like home today?",
  "What would you tell yourself a year from now?",
  "What small detail would you hate to forget?",
];

export const samples = [
  [
    "Moon on the terrace",
    "We took two blankets upstairs to catch the meteor shower. We saw exactly one shooting star, just as we were packing up. We both wished for another one.",
    "2026-11-22",
    "22:18",
    "peaceful",
    "#C79FC9",
  ],
  [
    "The last bus home",
    "We ran for it in the rain. The driver waited and then asked if we’d won the race. The whole back row clapped.",
    "2026-11-12",
    "19:41",
    "joyful",
    "#E0C36B",
  ],
  [
    "It finally ran!",
    "That little green tick after three nights of debugging. I took a picture of the screen, then called Amma to tell her it worked.",
    "2026-10-24",
    "23:50",
    "proud",
    "#8CA0C4",
  ],
  [
    "Pressed between pages",
    "A tiny yellow flower fell out of my old maths notebook. I remember picking it outside the library, waiting for you after class.",
    "2026-10-13",
    "16:42",
    "nostalgic",
    "#E8A798",
  ],
  [
    "The first leaf",
    "My desk plant grew a tiny new leaf. It’s folded up so tightly that it looks like a green pencil.",
    "2026-09-20",
    "08:15",
    "hopeful",
    "#8FA998",
  ],
  [
    "Two spoons",
    "She saved me half her chocolate cake and sent a photo of the two spoons waiting on the plate.",
    "2026-09-18",
    "17:04",
    "loved",
    "#E8A798",
  ],
  [
    "Window seat",
    "Five hours of music, coconut trees and raindrops racing down the glass. I didn’t open my laptop once.",
    "2026-08-27",
    "07:11",
    "peaceful",
    "#8CA0C4",
  ],
  [
    "A room full of strangers",
    "The first person in line asked me to join her team. By lunch we’d named our project, lost a charger and made plans to meet again.",
    "2026-08-15",
    "15:29",
    "excited",
    "#D9A441",
  ],
  [
    "Extra chutney",
    "I got to the canteen late. My friends had saved me a seat and a masala dosa, extra chutney and all.",
    "2026-07-30",
    "13:38",
    "grateful",
    "#E0C36B",
  ],
  [
    "Off-key chorus",
    "The power went out halfway through our favourite song. We kept singing in the dark, completely off-key.",
    "2026-07-12",
    "20:09",
    "joyful",
    "#C79FC9",
  ],
].map(([title, memory, date, time, mood, color], i) => ({
  id: -(i + 1),
  title,
  memory,
  date,
  time,
  mood,
  color,
  image: null,
}));

export function filterStars(entries, { search, mood, date }) {
  const text = search.trim().toLowerCase();
  return entries.filter(
    (m) =>
      (!mood || m.mood === mood) &&
      (!date || m.date === date) &&
      (!text || m.title.toLowerCase().includes(text) || m.memory.toLowerCase().includes(text)),
  );
}

// Shuffle the jar, leaving timeline order and active filters intact.
export function shuffledIds(entries) {
  const ids = entries.map((m) => m.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  if (ids.length > 1 && ids.every((id, i) => id === entries[i].id)) ids.push(ids.shift());
  return ids;
}
