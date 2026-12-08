// Sample data for the Kova prototype (fictional people and merchants).
export const user = { first: "Amara", last: "Okafor", email: "amara.okafor@example.com", phone: "+1 (704) 555-0182" };

export const accounts = [
  { id: "main", name: "Main account", number: "•••• 4821", balance: 8432.17 },
  { id: "save", name: "Rainy-day savings", number: "•••• 1190", balance: 12650.0, goal: 15000 },
];

export const contacts = [
  { id: "c1", name: "Jordan Lee", handle: "@jordanl", color: "#33406b" },
  { id: "c2", name: "Priya Nair", handle: "@priya.n", color: "#4b2f5e" },
  { id: "c3", name: "Mateo Ruiz", handle: "@mateo", color: "#2c4a3f" },
  { id: "c4", name: "Grace Kim", handle: "@gracek", color: "#5a3b2a" },
  { id: "c5", name: "Daniel Mensah", handle: "@dmensah", color: "#2f4558" },
  { id: "c6", name: "Sofia Rossi", handle: "@sofia.r", color: "#523046" },
];

export const categories = {
  groceries: { label: "Groceries", icon: "cart" },
  dining: { label: "Dining", icon: "receipt" },
  transport: { label: "Transport", icon: "truck" },
  bills: { label: "Bills", icon: "zap" },
  shopping: { label: "Shopping", icon: "tag" },
  income: { label: "Income", icon: "arrowDownLeft" },
  transfer: { label: "Transfer", icon: "repeat" },
};

export const transactions = [
  { id: "t1", merchant: "Harris Teeter", cat: "groceries", amount: -86.42, date: "2026-12-07", time: "18:24", status: "completed" },
  { id: "t2", merchant: "Salary · Northwind Ltd", cat: "income", amount: 4200.0, date: "2026-12-05", time: "09:00", status: "completed" },
  { id: "t3", merchant: "Jordan Lee", cat: "transfer", amount: -45.0, date: "2026-12-05", time: "20:11", status: "completed", note: "Concert tickets" },
  { id: "t4", merchant: "Duke Energy", cat: "bills", amount: -112.9, date: "2026-12-04", time: "07:30", status: "completed" },
  { id: "t5", merchant: "Uber", cat: "transport", amount: -18.6, date: "2026-12-04", time: "22:47", status: "completed" },
  { id: "t6", merchant: "Sweetgreen", cat: "dining", amount: -14.25, date: "2026-12-03", time: "12:38", status: "completed" },
  { id: "t7", merchant: "Target", cat: "shopping", amount: -63.18, date: "2026-12-02", time: "16:05", status: "pending" },
  { id: "t8", merchant: "Priya Nair", cat: "transfer", amount: 120.0, date: "2026-12-01", time: "10:15", status: "completed", note: "Rent split" },
  { id: "t9", merchant: "Spectrum Internet", cat: "bills", amount: -69.99, date: "2026-11-30", time: "08:00", status: "completed" },
  { id: "t10", merchant: "Trader Joe's", cat: "groceries", amount: -54.73, date: "2026-11-29", time: "11:20", status: "completed" },
  { id: "t11", merchant: "Lyft", cat: "transport", amount: -23.4, date: "2026-11-28", time: "19:02", status: "failed" },
  { id: "t12", merchant: "Chipotle", cat: "dining", amount: -11.85, date: "2026-11-27", time: "13:10", status: "completed" },
];

// Weekly spending, last 8 weeks (for the dashboard chart)
export const weekly = [
  { label: "Oct 13", value: 412 }, { label: "Oct 20", value: 365 }, { label: "Oct 27", value: 498 },
  { label: "Nov 3", value: 330 }, { label: "Nov 10", value: 441 }, { label: "Nov 17", value: 389 },
  { label: "Nov 24", value: 352 }, { label: "Dec 1", value: 418 },
];
