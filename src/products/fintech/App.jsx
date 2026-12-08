import { useMemo, useState } from "react";
import { useSubRoute, Link } from "../../lib/router.js";
import { Icon } from "../../ds/icons.jsx";
import {
  Button, IconButton, Input, Checkbox, Switch, Badge, Avatar, Modal, useToast, ToastProvider, Skeleton, Progress, EmptyState, Alert, Select, useFakeLoad, money,
} from "../../ds/components.jsx";
import { user, accounts, contacts, categories, transactions as seedTx, weekly } from "./data.js";
import "./kova.css";

const BASE = "/app/fintech";
const SCREENS = [
  ["welcome", "Welcome"], ["login", "Log in"], ["register", "Register"], ["home", "Dashboard"],
  ["activity", "Transactions"], ["pay", "Send money"], ["settings", "Settings"],
];

export default function KovaApp() {
  const [screen, go] = useSubRoute(BASE, "welcome");
  const [tx, setTx] = useState(seedTx);
  const [balance, setBalance] = useState(accounts[0].balance);
  const [hide, setHide] = useState(false);
  const authScreens = ["welcome", "login", "register"];
  const tab = screen.split("/")[0];

  const addPayment = (contact, amount, note) => {
    setBalance((b) => +(b - amount).toFixed(2));
    setTx((t) => [{ id: "n" + Date.now(), merchant: contact.name, cat: "transfer", amount: -amount, date: "2026-12-08", time: "now", status: "completed", note }, ...t]);
  };

  let view;
  switch (tab) {
    case "login": view = <Login go={go} />; break;
    case "register": view = <Register go={go} />; break;
    case "home": view = <Home go={go} tx={tx} balance={balance} hide={hide} setHide={setHide} />; break;
    case "activity": view = <Activity tx={tx} />; break;
    case "pay": view = <Pay go={go} balance={balance} onPay={addPayment} />; break;
    case "settings": view = <Settings go={go} hide={hide} setHide={setHide} />; break;
    default: view = <Welcome go={go} />;
  }

  return (
    <div className="kova-stage">
      <div className="kova-device" aria-label="Kova mobile app prototype">
        <div className="kova-screen">
          <ToastProvider>
            <div className="kova-status" aria-hidden="true"><span>9:41</span><span className="kova-notch" /><span>5G ▮▮▮</span></div>
            <div className="kova-view" key={tab}>{view}</div>
            {!authScreens.includes(tab) && <TabBar tab={tab} go={go} />}
          </ToastProvider>
        </div>
      </div>
      <aside className="kova-notes">
        <p className="kova-notes__eyebrow">Concept · Fintech mobile app</p>
        <h1>Kova</h1>
        <p>Everyday banking for people who want to know exactly where their money goes, in one glance and without jargon.</p>
        <nav aria-label="Jump to screen">
          <p className="kova-notes__label">Jump to a screen</p>
          <ul>
            {SCREENS.map(([id, label]) => (
              <li key={id}><a href={`#${BASE}/${id}`} aria-current={tab === id ? "page" : undefined}>{label}<Icon name="arrowRight" size={14} /></a></li>
            ))}
          </ul>
        </nav>
        <p className="kova-notes__label">Try these states</p>
        <ul className="kova-notes__tips">
          <li>Submit the log-in form empty to see inline validation.</li>
          <li>Send more than your balance to trigger the insufficient-funds error.</li>
          <li>Search for "zzz" in Transactions for the empty state.</li>
        </ul>
        <Link to="/case/fintech" className="btn btn--secondary btn--sm" style={{ marginTop: 16 }}>Read the case study</Link>
      </aside>
    </div>
  );
}

function TabBar({ tab, go }) {
  const items = [["home", "home", "Home"], ["activity", "list", "Activity"], ["pay", "send", "Pay"], ["settings", "settings", "Settings"]];
  return (
    <nav className="kova-tabbar" aria-label="Primary">
      {items.map(([id, icon, label]) => (
        <button key={id} className={id === "pay" ? "kova-tab kova-tab--pay" : "kova-tab"} aria-current={tab === id ? "page" : undefined} onClick={() => go(id)}>
          <Icon name={icon} size={id === "pay" ? 22 : 22} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

/* ---------------- auth ---------------- */
function Welcome({ go }) {
  return (
    <div className="kova-welcome">
      <div className="kova-welcome__art" aria-hidden="true">
        <div className="kova-orb kova-orb--1" /><div className="kova-orb kova-orb--2" />
        <div className="kova-minicard"><span>Kova</span><strong>$8,432.17</strong><small>Main account</small></div>
      </div>
      <div className="kova-welcome__copy">
        <h1>Money that makes sense.</h1>
        <p>See every dollar, send to friends instantly and set goals that actually stick.</p>
      </div>
      <div className="kova-stack">
        <Button size="lg" block onClick={() => go("register")}>Create free account</Button>
        <Button size="lg" block variant="secondary" onClick={() => go("login")}>I already have an account</Button>
      </div>
    </div>
  );
}

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

function Login({ go }) {
  const [f, setF] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const errors = {
    email: !f.email ? "Enter your email address" : !emailOk(f.email) ? "That email doesn't look right. Check for typos." : "",
    password: !f.password ? "Enter your password" : f.password.length < 8 ? "Passwords are at least 8 characters" : "",
  };
  const submit = (e) => {
    e.preventDefault();
    setTouched(true);
    setServerError("");
    if (errors.email || errors.password) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (f.password === "wrongpass") setServerError("Email or password is incorrect. You have 4 attempts left.");
      else go("home");
    }, 900);
  };
  return (
    <form className="kova-auth" onSubmit={submit} noValidate>
      <IconButton icon="arrowLeft" label="Back" type="button" onClick={() => go("welcome")} />
      <div>
        <h1>Welcome back</h1>
        <p className="kova-muted">Log in to continue to Kova.</p>
      </div>
      {serverError && <Alert tone="danger">{serverError}</Alert>}
      <Input label="Email" type="email" icon="user" autoComplete="email" placeholder="you@example.com" value={f.email}
        onChange={(e) => setF({ ...f, email: e.target.value })} error={touched ? errors.email : ""} />
      <Input label="Password" type="password" icon="lock" autoComplete="current-password" placeholder="••••••••" value={f.password}
        onChange={(e) => setF({ ...f, password: e.target.value })} error={touched ? errors.password : ""}
        hint="Demo: any valid email and 8+ character password. Use 'wrongpass' to see the server error." />
      <div className="kova-row-between">
        <Checkbox label="Remember this device" defaultChecked />
        <button type="button" className="kova-link">Forgot password?</button>
      </div>
      <Button type="submit" size="lg" block loading={loading}>{loading ? "Logging in…" : "Log in"}</Button>
      <p className="kova-muted kova-center">New to Kova? <button type="button" className="kova-link" onClick={() => go("register")}>Create an account</button></p>
    </form>
  );
}

function strength(pw) {
  const rules = [
    { ok: pw.length >= 8, label: "At least 8 characters" },
    { ok: /[A-Z]/.test(pw) && /[a-z]/.test(pw), label: "Upper- and lower-case letters" },
    { ok: /\d/.test(pw), label: "At least one number" },
    { ok: /[^A-Za-z0-9]/.test(pw), label: "At least one symbol" },
  ];
  const score = rules.filter((r) => r.ok).length;
  return { rules, score, label: ["Too weak", "Weak", "Fair", "Good", "Strong"][score] };
}

function Register({ go }) {
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", terms: false });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const s = strength(f.password);
  const err1 = {
    name: f.name.trim().split(" ").length < 2 ? "Enter your first and last name" : "",
    email: !emailOk(f.email) ? "Enter a valid email address" : "",
    phone: f.phone.replace(/\D/g, "").length < 10 ? "Enter a 10-digit phone number" : "",
  };
  const err2 = { password: s.score < 3 ? "Choose a stronger password" : "", terms: !f.terms ? "Please accept the terms to continue" : "" };
  const next = (e) => {
    e.preventDefault();
    if (step === 1) {
      setTouched({ ...touched, s1: true });
      if (!Object.values(err1).some(Boolean)) setStep(2);
    } else {
      setTouched({ ...touched, s2: true });
      if (Object.values(err2).some(Boolean)) return;
      setLoading(true);
      setTimeout(() => { setLoading(false); setStep(3); }, 1000);
    }
  };
  if (step === 3)
    return (
      <div className="kova-auth kova-success">
        <div className="kova-success__icon"><Icon name="check" size={36} strokeWidth={2.5} /></div>
        <h1>You're in, {f.name.split(" ")[0] || "friend"}.</h1>
        <p className="kova-muted">Your account is ready. We've sent a confirmation to {f.email}.</p>
        <Button size="lg" block onClick={() => go("home")}>Go to my dashboard</Button>
      </div>
    );
  return (
    <form className="kova-auth" onSubmit={next} noValidate>
      <div className="kova-row-between">
        <IconButton icon="arrowLeft" label="Back" type="button" onClick={() => (step === 1 ? go("welcome") : setStep(1))} />
        <span className="kova-muted" aria-live="polite">Step {step} of 2</span>
      </div>
      <Progress value={step * 50} label="Registration progress" />
      <div>
        <h1>{step === 1 ? "Let's get you set up" : "Secure your account"}</h1>
        <p className="kova-muted">{step === 1 ? "It takes about two minutes." : "You'll use this to log in and approve payments."}</p>
      </div>
      {step === 1 ? (
        <>
          <Input label="Full name" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={touched.s1 && err1.name} placeholder="Amara Okafor" />
          <Input label="Email" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={touched.s1 && err1.email} placeholder="you@example.com" />
          <Input label="Mobile number" type="tel" autoComplete="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} error={touched.s1 && err1.phone} hint="We'll text a code to verify it's you." placeholder="(704) 555-0182" />
        </>
      ) : (
        <>
          <Input label="Create password" type="password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={touched.s2 && err2.password} />
          <div className="kova-strength" aria-live="polite">
            <div className="kova-strength__bars" data-score={s.score} aria-hidden="true"><i /><i /><i /><i /></div>
            <span>Strength: <strong>{f.password ? s.label : "—"}</strong></span>
          </div>
          <ul className="kova-rules">
            {s.rules.map((r) => <li key={r.label} data-ok={r.ok}><Icon name={r.ok ? "check" : "minus"} size={14} />{r.label}</li>)}
          </ul>
          <Checkbox label="I agree to the Terms of Service and Privacy Policy" checked={f.terms} onChange={(e) => setF({ ...f, terms: e.target.checked })} />
          {touched.s2 && err2.terms && <span className="field__error" role="alert"><Icon name="alert" size={14} />{err2.terms}</span>}
        </>
      )}
      <Button type="submit" size="lg" block loading={loading}>{step === 1 ? "Continue" : loading ? "Creating account…" : "Create account"}</Button>
    </form>
  );
}

/* ---------------- dashboard ---------------- */
function Home({ go, tx, balance, hide, setHide }) {
  const loading = useFakeLoad(800);
  const [acct, setAcct] = useState("main");
  const a = acct === "main" ? { ...accounts[0], balance } : accounts[1];
  const spent = 418.0;
  return (
    <div className="kova-page">
      <header className="kova-head">
        <Avatar name={`${user.first} ${user.last}`} size={40} color="#2a3756" />
        <div>
          <p className="kova-muted kova-small">Good evening,</p>
          <p className="kova-strong">{user.first}</p>
        </div>
        <span style={{ flex: 1 }} />
        <IconButton icon="bell" label="Notifications (2 new)" />
      </header>

      <div className="kova-acct-switch" role="tablist" aria-label="Accounts">
        {accounts.map((x) => (
          <button key={x.id} role="tab" aria-selected={acct === x.id} onClick={() => setAcct(x.id)}>{x.name}</button>
        ))}
      </div>

      <section className="kova-balance" aria-label={`${a.name} balance`}>
        <div className="kova-row-between">
          <span className="kova-small">{a.name} · {a.number}</span>
          <button className="kova-iconlink" onClick={() => setHide(!hide)} aria-label={hide ? "Show balance" : "Hide balance"} aria-pressed={hide}>
            <Icon name={hide ? "eyeOff" : "eye"} size={18} />
          </button>
        </div>
        {loading ? <Skeleton w="70%" h={40} style={{ margin: "10px 0" }} /> : (
          <p className="kova-balance__amount tabular">{hide ? "••••••" : money(a.balance)}</p>
        )}
        {a.goal ? (
          <div className="kova-goal">
            <div className="kova-row-between kova-small"><span>Goal: {money(a.goal)}</span><span>{Math.round((a.balance / a.goal) * 100)}%</span></div>
            <Progress value={(a.balance / a.goal) * 100} label="Savings goal progress" />
          </div>
        ) : (
          <p className="kova-small kova-up"><Icon name="trendUp" size={14} /> +$1,204.50 this month</p>
        )}
      </section>

      <div className="kova-actions">
        {[["send", "Send", "pay"], ["receive", "Request", null], ["plus", "Top up", null], ["card", "Cards", null]].map(([icon, label, to]) => (
          <button key={label} className="kova-action" onClick={() => to && go(to)} aria-disabled={!to || undefined} title={to ? undefined : "Not part of this prototype"}>
            <span className="kova-action__icon"><Icon name={icon} size={20} /></span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      <section className="kova-card">
        <div className="kova-row-between">
          <h2 className="kova-h2">Spending</h2>
          <span className="kova-small kova-muted">Last 8 weeks</span>
        </div>
        <p className="kova-spent tabular">{money(spent)} <span className="kova-small kova-muted">this week · 7% below average</span></p>
        {loading ? <Skeleton h={120} r={12} /> : <SpendChart data={weekly} />}
      </section>

      <section>
        <div className="kova-row-between kova-section-head">
          <h2 className="kova-h2">Recent activity</h2>
          <button className="kova-link" onClick={() => go("activity")}>See all</button>
        </div>
        <ul className="kova-txlist">
          {loading ? [0, 1, 2].map((i) => <li key={i} className="kova-tx"><Skeleton w={40} h={40} r={12} /><div style={{ flex: 1, display: "grid", gap: 6 }}><Skeleton w="60%" /><Skeleton w="35%" h={10} /></div></li>)
            : tx.slice(0, 4).map((t) => <TxRow key={t.id} t={t} hide={hide} />)}
        </ul>
      </section>
    </div>
  );
}

function SpendChart({ data }) {
  const [active, setActive] = useState(data.length - 1);
  const max = Math.max(...data.map((d) => d.value));
  const avg = data.reduce((s, d) => s + d.value, 0) / data.length;
  return (
    <div className="kova-chart">
      <div className="kova-chart__tip tabular" aria-live="polite">{data[active].label}: <strong>{money(data[active].value)}</strong></div>
      <div className="kova-chart__plot" role="img" aria-label={`Weekly spending over 8 weeks, from ${money(Math.min(...data.map((d) => d.value)))} to ${money(max)}; average ${money(avg)}.`}>
        <div className="kova-chart__avg" style={{ bottom: `${(avg / max) * 100}%` }}><span>avg</span></div>
        {data.map((d, i) => (
          <button key={d.label} className="kova-chart__bar" data-active={i === active} style={{ height: `${(d.value / max) * 100}%` }}
            onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)} aria-label={`${d.label}: ${money(d.value)}`} />
        ))}
      </div>
      <div className="kova-chart__x" aria-hidden="true">{data.map((d, i) => <span key={d.label}>{i % 2 === 1 ? d.label.split(" ")[1] : ""}</span>)}</div>
    </div>
  );
}

function TxRow({ t, hide, onClick }) {
  const c = categories[t.cat];
  const incoming = t.amount > 0;
  return (
    <li>
      <button className="kova-tx" onClick={onClick} disabled={!onClick} aria-label={`${t.merchant}, ${incoming ? "received" : "spent"} ${money(Math.abs(t.amount))}, ${t.status}`}>
        <span className="kova-tx__icon" data-in={incoming}><Icon name={c.icon} size={18} /></span>
        <span className="kova-tx__main">
          <span className="kova-tx__name">{t.merchant}</span>
          <span className="kova-small kova-muted">{c.label} · {t.time}</span>
        </span>
        <span className="kova-tx__amt tabular" data-in={incoming}>
          {hide ? "•••" : `${incoming ? "+" : "−"}${money(Math.abs(t.amount))}`}
          {t.status !== "completed" && <Badge tone={t.status === "pending" ? "warning" : "danger"}>{t.status}</Badge>}
        </span>
      </button>
    </li>
  );
}

/* ---------------- transactions ---------------- */
function Activity({ tx }) {
  const loading = useFakeLoad(600);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(null);
  const toast = useToast();
  const list = useMemo(() => tx.filter((t) =>
    t.merchant.toLowerCase().includes(q.toLowerCase()) &&
    (filter === "all" || (filter === "in" && t.amount > 0) || (filter === "out" && t.amount < 0) || (filter === "pending" && t.status !== "completed"))
  ), [tx, q, filter]);
  const groups = list.reduce((acc, t) => ((acc[t.date] ||= []).push(t), acc), {});
  const fmtDate = (d) => new Date(d + "T12:00").toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  return (
    <div className="kova-page">
      <h1 className="kova-h1">Transactions</h1>
      <Input icon="search" placeholder="Search merchants or people" aria-label="Search transactions" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="kova-chips" role="group" aria-label="Filter transactions">
        {[["all", "All"], ["in", "Money in"], ["out", "Money out"], ["pending", "Needs attention"]].map(([v, l]) => (
          <button key={v} className="kova-chip" aria-pressed={filter === v} onClick={() => setFilter(v)}>{l}</button>
        ))}
      </div>
      {loading ? <div style={{ display: "grid", gap: 12 }}>{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} h={52} r={12} />)}</div>
        : list.length === 0 ? (
          <EmptyState icon="search" title="No matching transactions" action={<Button variant="secondary" size="sm" onClick={() => { setQ(""); setFilter("all"); }}>Clear filters</Button>}>
            Try another name, or clear your filters to see everything.
          </EmptyState>
        ) : Object.entries(groups).map(([date, items]) => (
          <section key={date}>
            <h2 className="kova-date">{fmtDate(date)}</h2>
            <ul className="kova-txlist">{items.map((t) => <TxRow key={t.id} t={t} onClick={() => setOpen(t)} />)}</ul>
          </section>
        ))}
      <Modal open={!!open} onClose={() => setOpen(null)} title="Transaction details"
        footer={<Button variant="secondary" icon="download" onClick={() => { toast("Receipt saved to Files"); setOpen(null); }}>Download receipt</Button>}>
        {open && (
          <div className="kova-detail">
            <span className="kova-tx__icon kova-tx__icon--lg" data-in={open.amount > 0}><Icon name={categories[open.cat].icon} size={26} /></span>
            <p className="kova-detail__amt tabular">{open.amount > 0 ? "+" : "−"}{money(Math.abs(open.amount))}</p>
            <p className="kova-strong">{open.merchant}</p>
            <Badge tone={open.status === "completed" ? "success" : open.status === "pending" ? "warning" : "danger"} dot>{open.status}</Badge>
            <dl className="kova-dl">
              <div><dt>Date</dt><dd>{fmtDate(open.date)}, {open.time}</dd></div>
              <div><dt>Category</dt><dd>{categories[open.cat].label}</dd></div>
              <div><dt>Account</dt><dd>Main · •••• 4821</dd></div>
              {open.note && <div><dt>Note</dt><dd>{open.note}</dd></div>}
              {open.status === "failed" && <div><dt>Reason</dt><dd>Card declined by merchant. You were not charged.</dd></div>}
            </dl>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ---------------- send money ---------------- */
function Pay({ go, balance, onPay }) {
  const [step, setStep] = useState("to");
  const [to, setTo] = useState(null);
  const [amt, setAmt] = useState("");
  const [note, setNote] = useState("");
  const [q, setQ] = useState("");
  const [sending, setSending] = useState(false);
  const value = parseFloat(amt || "0");
  const error = value > balance ? `That's more than your available balance of ${money(balance)}.`
    : value > 5000 ? "Single transfers are limited to $5,000." : "";
  const press = (k) => {
    if (k === "del") return setAmt((a) => a.slice(0, -1));
    if (k === "." && amt.includes(".")) return;
    if (amt.includes(".") && amt.split(".")[1].length >= 2) return;
    if (amt.replace(".", "").length >= 7) return;
    setAmt((a) => (a === "0" && k !== "." ? k : a + k));
  };
  const confirm = () => {
    setSending(true);
    setTimeout(() => { setSending(false); onPay(to, value, note); setStep("done"); }, 1200);
  };

  if (step === "to") {
    const list = contacts.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
    return (
      <div className="kova-page">
        <h1 className="kova-h1">Send money</h1>
        <Input icon="search" placeholder="Name, @handle or phone" aria-label="Search recipients" value={q} onChange={(e) => setQ(e.target.value)} />
        <p className="kova-label">Recent</p>
        <div className="kova-recents">
          {contacts.slice(0, 4).map((c) => (
            <button key={c.id} onClick={() => { setTo(c); setStep("amount"); }}><Avatar name={c.name} size={52} color={c.color} /><span>{c.name.split(" ")[0]}</span></button>
          ))}
        </div>
        <p className="kova-label">All contacts</p>
        {list.length ? (
          <ul className="kova-txlist">
            {list.map((c) => (
              <li key={c.id}><button className="kova-tx" onClick={() => { setTo(c); setStep("amount"); }}>
                <Avatar name={c.name} size={40} color={c.color} />
                <span className="kova-tx__main"><span className="kova-tx__name">{c.name}</span><span className="kova-small kova-muted">{c.handle}</span></span>
                <Icon name="chevronRight" size={18} />
              </button></li>
            ))}
          </ul>
        ) : <EmptyState icon="users" title="No one found">Check the spelling, or invite them to Kova.</EmptyState>}
      </div>
    );
  }
  if (step === "amount")
    return (
      <div className="kova-page kova-amount">
        <div className="kova-row-between">
          <IconButton icon="arrowLeft" label="Back to recipients" onClick={() => setStep("to")} />
          <span className="kova-strong">To {to.name}</span>
          <span style={{ width: 44 }} />
        </div>
        <div className="kova-amount__display" aria-live="polite">
          <p className="kova-amount__value tabular" data-error={!!error}>${amt || "0"}</p>
          <p className="kova-small" style={{ color: error ? "var(--c-danger)" : "var(--c-text-2)" }} role={error ? "alert" : undefined}>
            {error || `Available: ${money(balance)}`}
          </p>
        </div>
        <div className="kova-quick">{[20, 50, 100].map((v) => <button key={v} className="kova-chip" onClick={() => setAmt(String(v))}>${v}</button>)}</div>
        <input className="kova-note" placeholder="Add a note (optional)" aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={60} />
        <div className="kova-keypad">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "del"].map((k) => (
            <button key={k} onClick={() => press(k)} aria-label={k === "del" ? "Delete" : k}>{k === "del" ? <Icon name="arrowLeft" size={22} /> : k}</button>
          ))}
        </div>
        <Button size="lg" block disabled={!value || !!error} onClick={() => setStep("review")}>Review</Button>
      </div>
    );
  if (step === "review")
    return (
      <div className="kova-page">
        <div className="kova-row-between">
          <IconButton icon="arrowLeft" label="Edit amount" onClick={() => setStep("amount")} />
          <span className="kova-strong">Review</span>
          <span style={{ width: 44 }} />
        </div>
        <div className="kova-review">
          <Avatar name={to.name} size={64} color={to.color} />
          <p className="kova-muted">You're sending</p>
          <p className="kova-review__amt tabular">{money(value)}</p>
          <p className="kova-strong">to {to.name} <span className="kova-muted">{to.handle}</span></p>
        </div>
        <dl className="kova-dl kova-card">
          <div><dt>From</dt><dd>Main · •••• 4821</dd></div>
          <div><dt>Arrives</dt><dd>Instantly</dd></div>
          <div><dt>Fee</dt><dd>Free</dd></div>
          {note && <div><dt>Note</dt><dd>{note}</dd></div>}
          <div><dt>Balance after</dt><dd className="tabular">{money(balance - value)}</dd></div>
        </dl>
        <Button size="lg" block loading={sending} onClick={confirm} icon="lock">{sending ? "Sending securely…" : `Send ${money(value)}`}</Button>
        <p className="kova-small kova-muted kova-center">Payments to people you know are protected. Only send money to people you trust.</p>
      </div>
    );
  return (
    <div className="kova-auth kova-success">
      <div className="kova-success__icon"><Icon name="check" size={36} strokeWidth={2.5} /></div>
      <h1>Sent!</h1>
      <p className="kova-muted">{money(value)} is on its way to {to.name}. They'll get a notification right away.</p>
      <Button size="lg" block onClick={() => go("home")}>Done</Button>
      <Button size="lg" block variant="ghost" onClick={() => { setStep("to"); setAmt(""); setNote(""); setTo(null); }}>Send another</Button>
    </div>
  );
}

/* ---------------- settings ---------------- */
function Settings({ go, hide, setHide }) {
  const [confirm, setConfirm] = useState(false);
  const toast = useToast();
  const [prefs, setPrefs] = useState({ face: true, twofa: true, payments: true, marketing: false, weekly: true });
  const t = (k) => (e) => { setPrefs({ ...prefs, [k]: e.target.checked }); toast("Settings saved"); };
  return (
    <div className="kova-page">
      <h1 className="kova-h1">Settings</h1>
      <section className="kova-profile kova-card">
        <Avatar name={`${user.first} ${user.last}`} size={56} color="#2a3756" />
        <div style={{ minWidth: 0 }}>
          <p className="kova-strong">{user.first} {user.last}</p>
          <p className="kova-small kova-muted" style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{user.email}</p>
        </div>
        <Badge tone="success" dot>Verified</Badge>
      </section>
      <section className="kova-card kova-settings">
        <h2 className="kova-label">Security</h2>
        <Switch label="Face ID" description="Use Face ID to log in and approve payments" checked={prefs.face} onChange={t("face")} />
        <Switch label="Two-step verification" description="Text a code when you log in on a new device" checked={prefs.twofa} onChange={t("twofa")} />
        <button className="kova-rowlink"><Icon name="lock" size={18} />Change passcode<Icon name="chevronRight" size={18} /></button>
      </section>
      <section className="kova-card kova-settings">
        <h2 className="kova-label">Notifications</h2>
        <Switch label="Payments and transfers" checked={prefs.payments} onChange={t("payments")} />
        <Switch label="Weekly spending summary" checked={prefs.weekly} onChange={t("weekly")} />
        <Switch label="Product news and offers" checked={prefs.marketing} onChange={t("marketing")} />
      </section>
      <section className="kova-card kova-settings">
        <h2 className="kova-label">Preferences</h2>
        <Switch label="Hide balances" description="Blur amounts on the home screen in public" checked={hide} onChange={(e) => { setHide(e.target.checked); toast("Settings saved"); }} />
        <Select label="Currency" options={["USD · US dollar", "EUR · Euro", "GBP · British pound", "KES · Kenyan shilling"]} />
      </section>
      <Button variant="secondary" block icon="logout" onClick={() => setConfirm(true)}>Log out</Button>
      <p className="kova-small kova-muted kova-center">Kova 2.4.0 · Concept prototype</p>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Log out of Kova?"
        footer={<><Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button><Button variant="danger" onClick={() => go("welcome")}>Log out</Button></>}>
        <p className="kova-muted">You'll need your password or Face ID to log back in.</p>
      </Modal>
    </div>
  );
}
