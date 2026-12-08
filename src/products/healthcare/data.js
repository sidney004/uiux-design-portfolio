// Halo Health sample data. Invented for a self-initiated concept; not medical advice.

export const patient = { name: "Grace Mutua", first: "Grace", dob: "1981-04-12", id: "HH-204871" };

export const specialties = [
  { id: "gp", name: "General practice", icon: "stethoscope", blurb: "Check-ups, new symptoms, referrals" },
  { id: "cardio", name: "Cardiology", icon: "heartPulse", blurb: "Heart and blood pressure" },
  { id: "derm", name: "Dermatology", icon: "sparkle", blurb: "Skin, hair and nails" },
  { id: "endo", name: "Endocrinology", icon: "zap", blurb: "Thyroid, diabetes, hormones" },
];

export const doctors = [
  { id: "d1", name: "Dr. Amina Odhiambo", spec: "gp", title: "Family physician", years: 14, rating: 4.9, reviews: 212, langs: ["English", "Swahili"], video: true, next: "Thu, Dec 10", loc: "Halo Clinic, Gastonia", color: "#0f766e",
    about: "Dr. Odhiambo looks after whole families, from newborns to grandparents. She is known for unhurried appointments and explaining options clearly before deciding on a plan together.",
    edu: ["MD, University of Nairobi", "Residency in Family Medicine, Atrium Health"], focus: ["Preventive care", "Chronic conditions", "Women's health"] },
  { id: "d2", name: "Dr. Daniel Reyes", spec: "gp", title: "Internal medicine", years: 9, rating: 4.7, reviews: 148, langs: ["English", "Spanish"], video: true, next: "Wed, Dec 9", loc: "Halo Clinic, Gastonia", color: "#1e6091",
    about: "Dr. Reyes focuses on adult medicine and coordinating care for people seeing several specialists.", edu: ["MD, UNC School of Medicine"], focus: ["Adult medicine", "Care coordination"] },
  { id: "d3", name: "Dr. Helen Park", spec: "cardio", title: "Cardiologist", years: 18, rating: 4.8, reviews: 301, langs: ["English", "Korean"], video: false, next: "Mon, Dec 14", loc: "Halo Heart Center, Charlotte", color: "#9b2c2c",
    about: "Dr. Park specialises in high blood pressure and heart rhythm conditions.", edu: ["MD, Duke University", "Fellowship in Cardiology, Johns Hopkins"], focus: ["Hypertension", "Arrhythmia"] },
  { id: "d4", name: "Dr. Samuel Okafor", spec: "cardio", title: "Cardiologist", years: 11, rating: 4.6, reviews: 97, langs: ["English", "Igbo"], video: true, next: "Fri, Dec 11", loc: "Halo Heart Center, Charlotte", color: "#5a3e85",
    about: "Dr. Okafor runs the preventive cardiology programme.", edu: ["MD, Emory University"], focus: ["Preventive cardiology", "Cholesterol"] },
  { id: "d5", name: "Dr. Lena Fischer", spec: "derm", title: "Dermatologist", years: 7, rating: 4.9, reviews: 176, langs: ["English", "German"], video: true, next: "Thu, Dec 10", loc: "Halo Clinic, Gastonia", color: "#a34a00",
    about: "Dr. Fischer treats eczema, acne and skin cancer screening.", edu: ["MD, Wake Forest"], focus: ["Eczema", "Skin checks"] },
  { id: "d6", name: "Dr. Priyanka Rao", spec: "endo", title: "Endocrinologist", years: 12, rating: 4.8, reviews: 133, langs: ["English", "Hindi"], video: true, next: "Tue, Dec 15", loc: "Halo Clinic, Gastonia", color: "#3b6e22",
    about: "Dr. Rao manages thyroid conditions and diabetes with a focus on practical, sustainable plans.", edu: ["MD, Vanderbilt"], focus: ["Thyroid", "Type 2 diabetes"] },
];

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function nextDays(n = 10) {
  const out = [];
  const d = new Date(Date.UTC(2026, 11, 9));
  while (out.length < n) {
    const wd = d.getUTCDay();
    if (wd !== 0) out.push({ key: d.toISOString().slice(0, 10), dow: DAY[wd], day: d.getUTCDate(), mon: MON[d.getUTCMonth()], long: d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }) });
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}
const TIMES = ["8:30 AM", "9:15 AM", "10:00 AM", "10:45 AM", "11:30 AM", "1:30 PM", "2:15 PM", "3:00 PM", "3:45 PM", "4:30 PM"];
/** Deterministic availability: some slots are taken. */
export function slotsFor(doctorId, dayKey) {
  const seed = [...(doctorId + dayKey)].reduce((a, c) => a + c.charCodeAt(0), 0);
  return TIMES.map((t, i) => ({ time: t, taken: (seed + i * 7) % 5 < 2 }));
}

export const appointment = { id: "a1", doctor: "d1", date: "Friday, December 11", time: "10:00 AM", type: "In person", reason: "Follow-up on blood pressure readings", loc: "Halo Clinic, Gastonia · Room 2B" };

export const meds = [
  { id: "m1", name: "Lisinopril 10 mg", when: "Morning, with water", taken: true },
  { id: "m2", name: "Vitamin D3 1,000 IU", when: "With lunch", taken: false },
];

export const records = [
  { id: "r1", type: "lab", title: "Hemoglobin A1c", date: "Dec 2, 2026", value: 5.4, unit: "%", low: 4.0, high: 5.6, status: "normal", by: "d1",
    plain: "This shows your average blood sugar over the past 3 months. Yours is in the healthy range." },
  { id: "r2", type: "lab", title: "LDL cholesterol", date: "Dec 2, 2026", value: 142, unit: "mg/dL", low: 0, high: 129, status: "high", by: "d1",
    plain: "LDL is sometimes called 'bad' cholesterol. Yours is a little above the recommended range. Dr. Odhiambo will discuss options at your follow-up; this is common and usually manageable." },
  { id: "r3", type: "lab", title: "TSH (thyroid)", date: "Dec 2, 2026", value: 2.1, unit: "mIU/L", low: 0.4, high: 4.0, status: "normal", by: "d1",
    plain: "This checks how well your thyroid is working. Your result is in the normal range." },
  { id: "r4", type: "lab", title: "Vitamin D", date: "Sep 18, 2026", value: 24, unit: "ng/mL", low: 30, high: 100, status: "low", by: "d1",
    plain: "Your vitamin D was below the recommended range, which is why a daily supplement was suggested." },
  { id: "r5", type: "visit", title: "Annual physical", date: "Dec 2, 2026", by: "d1", plain: "Routine check-up. Blood pressure 138/86. Blood tests ordered; follow-up booked for December 11." },
  { id: "r6", type: "visit", title: "Skin check", date: "Jun 4, 2026", by: "d5", plain: "Full skin examination. No concerns found. Next check suggested in 12 months." },
  { id: "r7", type: "immunisation", title: "Influenza vaccine", date: "Oct 14, 2026", by: "d1", plain: "Seasonal flu vaccine given in the left arm. Next due autumn 2027." },
  { id: "r8", type: "immunisation", title: "Tdap booster", date: "Mar 3, 2022", by: "d2", plain: "Tetanus, diphtheria and whooping cough booster. Next due 2032." },
];

export const notifications = [
  { id: "n1", kind: "appointment", title: "Appointment on Friday", body: "Dr. Odhiambo, Fri Dec 11 at 10:00 AM. Please confirm you can make it.", time: "1 h ago", unread: true, action: "Confirm" },
  { id: "n2", kind: "result", title: "New lab results available", body: "Results from your December 2 blood test are ready, with plain-language explanations.", time: "Yesterday", unread: true, action: "View results" },
  { id: "n3", kind: "med", title: "Refill reminder", body: "Lisinopril 10 mg: about 5 days left. Request a refill from your pharmacy.", time: "Yesterday", unread: true, action: "Request refill" },
  { id: "n4", kind: "message", title: "Message from Dr. Odhiambo", body: "Thanks for coming in. I've added notes from today's visit to your records.", time: "Dec 2", unread: false, action: "Reply" },
  { id: "n5", kind: "info", title: "Flu clinic hours extended", body: "Walk-in flu vaccines are available weekdays until 7 PM through December.", time: "Nov 28", unread: false, action: null },
];
