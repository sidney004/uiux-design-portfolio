// Pulseboard sample data. Deterministic (seeded), so screenshots and tests are stable.
// All figures are invented for this self-initiated concept.

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export const RANGES = [
  { value: "7d", label: "7 days", points: 7, step: 1 },
  { value: "30d", label: "30 days", points: 30, step: 1 },
  { value: "90d", label: "90 days", points: 13, step: 7 },
];
export const SEGMENTS = [
  { value: "all", label: "All plans", k: 1 },
  { value: "free", label: "Free", k: 0.62 },
  { value: "pro", label: "Pro", k: 0.29 },
  { value: "enterprise", label: "Enterprise", k: 0.09 },
];

const END = new Date(Date.UTC(2026, 11, 7));
const fmt = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** One series of daily (or weekly) active users for current and previous period. */
export function getSeries(range, segment) {
  const r = RANGES.find((x) => x.value === range);
  const seg = SEGMENTS.find((x) => x.value === segment);
  const rand = rng(range.length * 97 + segment.length * 13 + r.points);
  const base = 4200 * seg.k * (r.step === 7 ? 6.1 : 1);
  const labels = [], current = [], previous = [];
  for (let i = 0; i < r.points; i++) {
    const d = new Date(END);
    d.setUTCDate(END.getUTCDate() - (r.points - 1 - i) * r.step);
    labels.push(fmt(d));
    const weekday = r.step === 1 ? [0.78, 1.02, 1.08, 1.1, 1.05, 0.98, 0.74][d.getUTCDay()] : 1;
    const trend = 1 + (i / r.points) * 0.12;
    current.push(Math.round(base * weekday * trend * (0.94 + rand() * 0.12)));
    previous.push(Math.round(base * weekday * (0.92 + rand() * 0.12)));
  }
  return { labels, current, previous };
}

export function getKpis(range, segment) {
  const { current, previous } = getSeries(range, segment);
  const seg = SEGMENTS.find((x) => x.value === segment);
  const rand = rng(range.length * 31 + segment.length * 7);
  const avg = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  const signups = current.map((v) => Math.round(v * (0.05 + rand() * 0.01)));
  const signupsPrev = previous.map((v) => Math.round(v * (0.052 + rand() * 0.01)));
  const conv = 3.1 + rand() * 0.6, convPrev = 3.0 + rand() * 0.6;
  const mrr = 182400 * (segment === "all" ? 1 : segment === "free" ? 0 : segment === "pro" ? 0.58 : 0.42);
  return [
    { id: "active", label: "Avg. active users", value: Math.round(avg(current)), prev: Math.round(avg(previous)), format: "int", spark: current },
    { id: "signups", label: "New sign-ups", value: signups.reduce((a, b) => a + b, 0), prev: signupsPrev.reduce((a, b) => a + b, 0), format: "int", spark: signups },
    { id: "conv", label: "Trial → paid", value: segment === "free" ? 0 : conv, prev: segment === "free" ? 0 : convPrev, format: "pct", spark: signups.map((v, i) => v / (current[i] || 1)) },
    { id: "mrr", label: "MRR", value: Math.round(mrr * (1 + rand() * 0.04)), prev: Math.round(mrr * 0.97), format: "usd", spark: current.map((v, i) => mrr * (0.97 + i * 0.002)), seg: seg.label },
  ];
}

export function getChannels(range, segment) {
  const rand = rng(range.length * 11 + segment.length * 5);
  const k = SEGMENTS.find((x) => x.value === segment).k * (range === "7d" ? 1 : range === "30d" ? 4.2 : 12.5);
  return [
    ["Organic search", 0.36], ["Direct", 0.24], ["Referral", 0.17], ["Paid social", 0.13], ["Partners", 0.1],
  ].map(([name, share]) => ({ name, value: Math.round(1500 * share * k * (0.9 + rand() * 0.2)) }))
    .sort((a, b) => b.value - a.value);
}

export function getFeatures(segment) {
  const rand = rng(segment.length * 17);
  return ["Dashboards", "Funnels", "Alerts", "Cohorts", "API"].map((name, i) => ({ name, value: Math.round((78 - i * 13) * (0.85 + rand() * 0.3)) }))
    .sort((a, b) => b.value - a.value);
}

export const funnel = [
  { step: "Visited pricing", value: 18420 },
  { step: "Started trial", value: 4310 },
  { step: "Connected data", value: 2688 },
  { step: "Invited a teammate", value: 1406 },
  { step: "Converted to paid", value: 612 },
];

export const reports = [
  { id: "r1", name: "Weekly exec summary", owner: "Priya Shah", updated: "Dec 7", schedule: "Mondays 8:00", mine: true, kind: "Summary" },
  { id: "r2", name: "Activation funnel by plan", owner: "Priya Shah", updated: "Dec 5", schedule: null, mine: true, kind: "Funnel" },
  { id: "r3", name: "Churn risk accounts", owner: "Marcus Lee", updated: "Dec 4", schedule: "Daily 7:00", mine: false, kind: "Table" },
  { id: "r4", name: "Feature adoption, Q4", owner: "Elena Rossi", updated: "Nov 30", schedule: null, mine: false, kind: "Trend" },
  { id: "r5", name: "Paid social attribution", owner: "Jonah Park", updated: "Nov 28", schedule: "Fridays 16:00", mine: false, kind: "Breakdown" },
];

export const ROLES = ["Owner", "Admin", "Editor", "Viewer"];
export const members = [
  { id: "u1", name: "Priya Shah", email: "priya@northwind.io", role: "Owner", status: "active", last: 0 },
  { id: "u2", name: "Marcus Lee", email: "marcus@northwind.io", role: "Admin", status: "active", last: 2 },
  { id: "u3", name: "Elena Rossi", email: "elena@northwind.io", role: "Editor", status: "active", last: 26 },
  { id: "u4", name: "Jonah Park", email: "jonah@northwind.io", role: "Editor", status: "active", last: 50 },
  { id: "u5", name: "Aisha Bello", email: "aisha@northwind.io", role: "Viewer", status: "active", last: 75 },
  { id: "u6", name: "Tomás Ruiz", email: "tomas@northwind.io", role: "Viewer", status: "suspended", last: 340 },
  { id: "u7", name: "Hana Kim", email: "hana@northwind.io", role: "Viewer", status: "active", last: 5 },
];
