// Tandem sample data, invented for a self-initiated concept. "Today" is Tue 8 Dec 2026.
export const TODAY = "2026-12-08";

export const team = [
  { id: "mateo", name: "Mateo Silva", role: "Design lead", color: "#5b3df5" },
  { id: "zara", name: "Zara Ahmed", role: "Brand designer", color: "#e24e2c" },
  { id: "kofi", name: "Kofi Mensah", role: "Front-end developer", color: "#0f766e" },
  { id: "lena", name: "Lena Novak", role: "Copywriter", color: "#a15c07" },
  { id: "ivy", name: "Ivy Chen", role: "Producer", color: "#1e5aa8" },
];
export const ME = "mateo";

export const projects = [
  { id: "aurora", name: "Aurora rebrand", client: "Aurora Coffee Co.", color: "#5b3df5", due: "2026-12-18" },
  { id: "field", name: "Fieldnotes app", client: "Internal", color: "#0f766e", due: "2027-01-22" },
  { id: "kiln", name: "Kiln website", client: "Kiln Pottery", color: "#e24e2c", due: "2027-02-05" },
];

export const COLUMNS = [
  { id: "todo", name: "To do" },
  { id: "doing", name: "In progress" },
  { id: "review", name: "In review" },
  { id: "done", name: "Done" },
];
export const PRIORITIES = { high: "High", med: "Medium", low: "Low" };

export const tasks = [
  { id: "t1", title: "Finalise logo lockups", status: "review", priority: "high", who: "zara", due: "2026-12-09", tag: "Identity" },
  { id: "t2", title: "Packaging dieline for 250 g bag", status: "doing", priority: "high", who: "zara", due: "2026-12-10", tag: "Packaging" },
  { id: "t3", title: "Write brand voice guidelines", status: "doing", priority: "med", who: "lena", due: "2026-12-10", tag: "Copy" },
  { id: "t4", title: "Build colour token export", status: "todo", priority: "med", who: "kofi", due: "2026-12-07", tag: "Dev" },
  { id: "t5", title: "Client review call prep", status: "todo", priority: "high", who: "ivy", due: "2026-12-11", tag: "PM" },
  { id: "t6", title: "Menu board templates", status: "todo", priority: "low", who: "zara", due: "2026-12-15", tag: "Print" },
  { id: "t7", title: "Social launch kit (12 posts)", status: "todo", priority: "med", who: "lena", due: "2026-12-16", tag: "Social" },
  { id: "t8", title: "Website hero animation", status: "doing", priority: "med", who: "kofi", due: "2026-12-14", tag: "Dev" },
  { id: "t9", title: "Typeface licensing", status: "done", priority: "low", who: "ivy", due: "2026-12-04", tag: "PM" },
  { id: "t10", title: "Moodboard round 2", status: "done", priority: "med", who: "mateo", due: "2026-12-02", tag: "Identity" },
  { id: "t11", title: "Brand book layout", status: "todo", priority: "high", who: "mateo", due: "2026-12-17", tag: "Identity" },
  { id: "t12", title: "Photography shot list", status: "review", priority: "low", who: "ivy", due: "2026-12-12", tag: "Photo" },
];

export const comments = {
  t1: [
    { id: "c1", who: "zara", text: "Uploaded v3 with the tighter wordmark spacing. @Mateo can you check the stacked version at small sizes?", time: "Today, 9:12" },
    { id: "c2", who: "kofi", text: "The horizontal one renders crisply at 24 px in the nav. 👍", time: "Today, 9:40" },
  ],
  t2: [{ id: "c3", who: "ivy", text: "Printer needs final files by Thursday noon.", time: "Yesterday" }],
};

export const inbox = [
  { id: "i1", kind: "mention", who: "zara", task: "t1", text: "@Mateo can you check the stacked version at small sizes?", time: "9:12", unread: true },
  { id: "i2", kind: "comment", who: "ivy", task: "t2", text: "Printer needs final files by Thursday noon.", time: "Yesterday", unread: true },
  { id: "i3", kind: "assign", who: "ivy", task: "t11", text: "assigned you “Brand book layout”", time: "Yesterday", unread: true },
  { id: "i4", kind: "status", who: "lena", task: "t3", text: "moved “Write brand voice guidelines” to In progress", time: "Mon", unread: false },
  { id: "i5", kind: "mention", who: "kofi", task: "t8", text: "@Mateo do we want the hero to loop or play once?", time: "Mon", unread: false },
];
