export const colors = [
  "White",
  "Lavender",
  "Peach",
  "Mint",
  "Blue",
  "Pink",
  "Yellow",
];
export const limit = 2 * 1024 * 1024;
export const blank = () => ({
  id: crypto.randomUUID(),
  title: "",
  content: "",
  tags: "",
  category: "",
  color: "White",
  created: Date.now(),
  updated: Date.now(),
  pin: false,
  fav: false,
  status: "active",
});
export function initial() {
  const categories = ["Work", "Personal", "Ideas", "Learning"];
  const notes = [
    [
      "Product launch plan",
      "Finalize the landing page, coordinate with marketing, and prepare the launch announcement for Friday.",
      "Work",
      "Product, Planning",
      "Lavender",
      "🚀",
    ],
    [
      "Weekend getaway",
      "A quiet cabin in the hills, morning hikes and a good book. Remember to pack the camera and trail shoes.",
      "Personal",
      "Travel, Weekend",
      "Peach",
      "🏕️",
    ],
    [
      "App ideas",
      "A habit tracker that grows a virtual garden. Each completed habit helps a new plant bloom.",
      "Ideas",
      "Inspiration, App",
      "Mint",
      "💡",
    ],
    [
      "React hooks guide",
      "useState manages local state. useEffect keeps components in sync with external systems.",
      "Learning",
      "React, JavaScript",
      "Blue",
      "⚛️",
    ],
    [
      "Reading list",
      "The Creative Act — Rick Rubin\nAtomic Habits — James Clear\nDeep Work — Cal Newport",
      "Personal",
      "Books",
      "Pink",
      "📚",
    ],
    [
      "Design team sync",
      "Review the new dashboard layouts and discuss feedback on the onboarding flow.",
      "Work",
      "Design, Meeting",
      "Yellow",
      "🎨",
    ],
    [
      "Morning routine",
      "Stretch for ten minutes, drink water and write down three priorities.",
      "Personal",
      "Habits",
      "Mint",
      "🌱",
    ],
    [
      "Portfolio refresh",
      "Add case studies and simplify the project gallery.",
      "Work",
      "Design",
      "Lavender",
      "💻",
    ],
    [
      "Coffee journal",
      "Try a finer grind for the next pour over.",
      "Ideas",
      "Coffee",
      "Peach",
      "☕",
    ],
  ].map(([title, content, category, tags, color, icon], i) => {
    const time = Date.now() - i * 86400000;
    return {
      ...blank(),
      title,
      content,
      category,
      tags,
      color,
      icon,
      pin: i < 3,
      fav: [0, 2, 4, 6].includes(i),
      created: time,
      updated: time,
      sample: true,
    };
  });
  return { categories, notes };
}
export function validate(data) {
  const { categories, notes } = data;
  const ids = new Set();
  const date = (n) => Number.isInteger(n) && n >= 0 && n <= 8640000000000000;
  if (
    !Array.isArray(categories) ||
    categories.some(
      (c) => typeof c !== "string" || !c.trim() || c.length > 60,
    ) ||
    new Set(categories).size !== categories.length ||
    !Array.isArray(notes)
  )
    throw Error();
  for (const n of notes) {
    if (
      !["id", "title", "content", "tags", "category"].every(
        (k) => typeof n[k] === "string",
      ) ||
      !n.id.trim() ||
      ids.has(n.id) ||
      (!n.title.trim() && !n.content.trim()) ||
      !["active", "archive", "trash"].includes(n.status) ||
      !colors.includes(n.color) ||
      (n.category && !categories.includes(n.category)) ||
      typeof n.pin !== "boolean" ||
      typeof n.fav !== "boolean" ||
      !date(n.created) ||
      !date(n.updated) ||
      (n.icon !== undefined &&
        (typeof n.icon !== "string" || n.icon.length > 12)) ||
      (n.sample !== undefined && typeof n.sample !== "boolean")
    )
      throw Error();
    ids.add(n.id);
  }
  return { categories, notes };
}
export function download(name, value, type = "application/json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([value], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export const tagsOf = (n) => [
  ...new Set(
    n.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
  ),
];
export const matches = (n, q) =>
  [n.title, n.content, n.tags, n.category].some((s) =>
    s.toLowerCase().includes(q.trim().toLowerCase()),
  );
