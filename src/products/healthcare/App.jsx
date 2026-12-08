import { useMemo, useState } from "react";
import { useSubRoute } from "../../lib/router.js";
import { Icon } from "../../ds/icons.jsx";
import { Button, IconButton, Input, Textarea, Badge, Avatar, Modal, useToast, Skeleton, EmptyState, Alert, Segmented, Tabs, useFakeLoad } from "../../ds/components.jsx";
import { patient, specialties, doctors, nextDays, slotsFor, appointment as seedAppt, meds as seedMeds, records, notifications as seedNotes } from "./data.js";
import "./halo.css";

const BASE = "/app/healthcare";
const byId = Object.fromEntries(doctors.map((d) => [d.id, d]));

export default function HaloApp() {
  const [screen, go] = useSubRoute(BASE, "dashboard");
  const [appt, setAppt] = useState(seedAppt);
  const [notes, setNotes] = useState(seedNotes);
  const [draftDoctor, setDraftDoctor] = useState(null);
  const [parts] = [screen.split("/")];
  const tab = parts[0];
  const unread = notes.filter((n) => n.unread).length;

  const nav = [["dashboard", "Home", "home"], ["book", "Book", "calendar"], ["records", "Records", "file"], ["notifications", "Alerts", "bell"]];
  const bookWith = (id) => { setDraftDoctor(id); go("book"); };

  let view;
  switch (tab) {
    case "book": view = <Book go={go} preset={draftDoctor} clearPreset={() => setDraftDoctor(null)} onBooked={setAppt} />; break;
    case "doctors": view = <Doctor id={parts[1] || "d1"} go={go} bookWith={bookWith} />; break;
    case "records": view = <Records go={go} />; break;
    case "notifications": view = <Notifications notes={notes} setNotes={setNotes} go={go} />; break;
    default: view = <Dashboard go={go} appt={appt} setAppt={setAppt} unread={unread} />;
  }

  return (
    <div className="halo">
      <a className="halo-skip" href="#halo-main">Skip to content</a>
      <header className="halo-top">
        <div className="halo-wrap halo-top__row">
          <button className="halo-logo" onClick={() => go("dashboard")} aria-label="Halo Health home">
            <span className="halo-logo__mark" aria-hidden="true" />Halo<span>Health</span>
          </button>
          <nav className="halo-nav" aria-label="Main">
            {nav.map(([k, l, ic]) => (
              <button key={k} aria-current={tab === k || (k === "book" && tab === "doctors") ? "page" : undefined} onClick={() => go(k)}>
                {l === "Alerts" ? "Notifications" : l}
                {k === "notifications" && unread > 0 && <span className="halo-count" aria-label={`${unread} unread`}>{unread}</span>}
              </button>
            ))}
          </nav>
          <div className="halo-me">
            <Avatar name={patient.name} size={38} color="#12302f" />
            <span><strong>{patient.name}</strong><small>Patient ID {patient.id}</small></span>
          </div>
        </div>
      </header>
      <main id="halo-main" className="halo-main" tabIndex={-1}>{view}</main>
      <nav className="halo-tabbar" aria-label="Main">
        {nav.map(([k, l, ic]) => (
          <button key={k} aria-current={tab === k || (k === "book" && tab === "doctors") ? "page" : undefined} onClick={() => go(k)}>
            <span className="halo-tabbar__icon"><Icon name={ic} size={22} />{k === "notifications" && unread > 0 && <i aria-hidden="true">{unread}</i>}</span>
            {l}{k === "notifications" && unread > 0 && <span className="sr-only">, {unread} unread</span>}
          </button>
        ))}
      </nav>
    </div>
  );
}

function DocAvatar({ d, size = 56 }) {
  return <span className="halo-docav" style={{ width: size, height: size, background: d.color, fontSize: size * 0.34 }} aria-hidden="true">{d.name.replace("Dr. ", "").split(" ").map((p) => p[0]).join("")}</span>;
}

function Stars({ value, reviews }) {
  return <span className="halo-stars"><Icon name="star" size={15} /><strong>{value}</strong><span>({reviews} reviews)</span></span>;
}

/* ---------- Dashboard ---------- */

function Dashboard({ go, appt, setAppt, unread }) {
  const loading = useFakeLoad(600);
  const [meds, setMeds] = useState(seedMeds);
  const [cancel, setCancel] = useState(false);
  const toast = useToast();
  const d = appt && byId[appt.doctor];
  const latest = records.filter((r) => r.type === "lab").slice(0, 3);

  return (
    <div className="halo-wrap halo-page">
      <section className="halo-hello">
        <div>
          <p className="halo-eyebrow">Tuesday, December 8</p>
          <h1>Good morning, {patient.first}</h1>
          <p className="halo-muted">{unread > 0 ? `You have ${unread} update${unread > 1 ? "s" : ""} waiting.` : "You're all caught up."}</p>
        </div>
        <Button icon="plus" size="lg" onClick={() => go("book")}>Book appointment</Button>
      </section>

      <div className="halo-dash">
        <section className="halo-card halo-next" aria-labelledby="next-h">
          <h2 id="next-h" className="halo-card__title"><Icon name="calendar" size={20} />Next appointment</h2>
          {loading ? <><Skeleton h={56} w={56} r={28} /><Skeleton h={18} w="70%" /><Skeleton h={14} w="50%" /></> : appt ? (
            <>
              <div className="halo-next__doc">
                <DocAvatar d={d} />
                <div>
                  <button className="halo-link" onClick={() => go(`doctors/${d.id}`)}>{d.name}</button>
                  <p className="halo-muted">{d.title}</p>
                </div>
              </div>
              <dl className="halo-next__facts">
                <div><dt><Icon name="calendar" size={18} />Date</dt><dd>{appt.date}</dd></div>
                <div><dt><Icon name="clock" size={18} />Time</dt><dd>{appt.time}</dd></div>
                <div><dt><Icon name={appt.type === "Video" ? "video" : "mapPin"} size={18} />{appt.type === "Video" ? "Video visit" : "Location"}</dt><dd>{appt.type === "Video" ? "Link sent 15 minutes before" : appt.loc}</dd></div>
              </dl>
              <p className="halo-reason"><strong>Reason:</strong> {appt.reason}</p>
              <div className="halo-actions">
                <Button variant="secondary" onClick={() => go("book")}>Reschedule</Button>
                <Button variant="ghost" onClick={() => setCancel(true)}>Cancel appointment</Button>
              </div>
            </>
          ) : (
            <EmptyState icon="calendar" title="No upcoming appointments" action={<Button onClick={() => go("book")}>Book an appointment</Button>}>
              When you book a visit, it will show up here with directions and reminders.
            </EmptyState>
          )}
        </section>

        <section className="halo-card" aria-labelledby="meds-h">
          <h2 id="meds-h" className="halo-card__title"><Icon name="pill" size={20} />Today's medicines</h2>
          <ul className="halo-meds">
            {meds.map((m) => (
              <li key={m.id} data-done={m.taken}>
                <label>
                  <input type="checkbox" checked={m.taken} onChange={() => { setMeds((xs) => xs.map((x) => x.id === m.id ? { ...x, taken: !x.taken } : x)); if (!m.taken) toast(`${m.name.split(" ")[0]} marked as taken`); }} />
                  <span className="halo-meds__box" aria-hidden="true"><Icon name="check" size={16} strokeWidth={2.5} /></span>
                  <span><strong>{m.name}</strong><small>{m.when}{m.taken ? " · Taken" : ""}</small></span>
                </label>
              </li>
            ))}
          </ul>
          <Button variant="secondary" icon="repeat" block onClick={() => toast("Refill requested from CVS Pharmacy, Gastonia")}>Request a refill</Button>
        </section>

        <section className="halo-card halo-results" aria-labelledby="res-h">
          <div className="halo-row-between">
            <h2 id="res-h" className="halo-card__title"><Icon name="file" size={20} />Latest results</h2>
            <button className="halo-link" onClick={() => go("records")}>All records</button>
          </div>
          <ul className="halo-mini">
            {latest.map((r) => (
              <li key={r.id}>
                <div><strong>{r.title}</strong><small>{r.date}</small></div>
                <span className="halo-mini__val tabular">{r.value} {r.unit}</span>
                <StatusTag status={r.status} />
              </li>
            ))}
          </ul>
        </section>

        <section className="halo-card halo-quick" aria-label="Quick actions">
          {[["Message your care team", "message", () => toast("Messaging opens in the full app")], ["Find a doctor", "search", () => go("book")], ["Medical records", "file", () => go("records")], ["Notifications", "bell", () => go("notifications")]].map(([l, ic, fn]) => (
            <button key={l} onClick={fn}><span><Icon name={ic} size={22} /></span>{l}<Icon name="chevronRight" size={18} /></button>
          ))}
        </section>
      </div>

      <Modal open={cancel} onClose={() => setCancel(false)} title="Cancel this appointment?"
        footer={<><Button variant="secondary" onClick={() => setCancel(false)}>Keep appointment</Button><Button variant="danger" onClick={() => { setAppt(null); setCancel(false); toast("Appointment cancelled. Dr. Odhiambo's office has been told."); }}>Yes, cancel it</Button></>}>
        <p>{d?.name} · {appt?.date} at {appt?.time}</p>
        <p className="halo-muted" style={{ marginTop: 8 }}>You can rebook at any time. Cancelling less than 24 hours before may incur a fee under your clinic's policy.</p>
      </Modal>
    </div>
  );
}

function StatusTag({ status }) {
  const map = { normal: ["success", "check", "Within range"], high: ["warning", "trendUp", "Above range"], low: ["warning", "trendDown", "Below range"] };
  const [tone, icon, text] = map[status];
  return <span className={`halo-status halo-status--${tone}`}><Icon name={icon} size={14} strokeWidth={2.2} />{text}</span>;
}

/* ---------- Booking wizard ---------- */

const STEPS = ["Specialty", "Doctor", "Time", "Confirm"];

function Book({ go, preset, clearPreset, onBooked }) {
  const pre = preset && byId[preset];
  const [step, setStep] = useState(pre ? 2 : 0);
  const [spec, setSpec] = useState(pre ? pre.spec : null);
  const [doc, setDoc] = useState(pre ? pre.id : null);
  const days = useMemo(() => nextDays(10), []);
  const [day, setDay] = useState(days[1].key);
  const [time, setTime] = useState(null);
  const [type, setType] = useState("In person");
  const [reason, setReason] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const toast = useToast();
  const d = doc && byId[doc];
  const dayObj = days.find((x) => x.key === day);
  const slots = d ? slotsFor(d.id, day) : [];

  const confirm = () => {
    if (reason.trim().length < 10) return setErr("Please add a short reason (at least 10 characters) so your doctor can prepare.");
    setErr(""); setBusy(true);
    setTimeout(() => {
      onBooked({ id: "a" + Date.now(), doctor: d.id, date: dayObj.long, time, type, reason: reason.trim(), loc: d.loc });
      setBusy(false); setDone(true); clearPreset();
    }, 900);
  };

  if (done) return (
    <div className="halo-wrap halo-page halo-done">
      <span className="halo-done__icon"><Icon name="check" size={36} strokeWidth={2.4} /></span>
      <h1>You're booked</h1>
      <p className="halo-muted">{d.name} · {dayObj.long} at {time} · {type}</p>
      <Alert tone="info">We'll remind you the day before{type === "Video" ? " and send a video link 15 minutes before the start" : ""}. You can reschedule from your home screen.</Alert>
      <div className="halo-actions"><Button onClick={() => go("dashboard")}>Back to home</Button><Button variant="secondary" icon="calendar" onClick={() => toast("Added to your calendar")}>Add to calendar</Button></div>
    </div>
  );

  return (
    <div className="halo-wrap halo-page">
      <h1 className="halo-h1">Book an appointment</h1>
      <ol className="halo-steps" aria-label="Booking progress">
        {STEPS.map((s, i) => (
          <li key={s} data-state={i < step ? "done" : i === step ? "current" : "todo"} aria-current={i === step ? "step" : undefined}>
            <span>{i < step ? <Icon name="check" size={14} strokeWidth={2.6} /> : i + 1}</span>{s}
          </li>
        ))}
      </ol>

      <div className="halo-book">
        <div className="halo-book__main">
          {step === 0 && (
            <fieldset className="halo-choice">
              <legend>What kind of care do you need?</legend>
              <div className="halo-specs">
                {specialties.map((s) => (
                  <label key={s.id} className="halo-spec" data-checked={spec === s.id}>
                    <input type="radio" name="spec" checked={spec === s.id} onChange={() => { setSpec(s.id); setDoc(null); setTime(null); }} />
                    <span className="halo-spec__icon"><Icon name={s.icon} size={24} /></span>
                    <strong>{s.name}</strong><small>{s.blurb}</small>
                  </label>
                ))}
              </div>
              <p className="halo-muted halo-small"><Icon name="info" size={16} />Not sure? Choose General practice. Your GP can refer you to a specialist.</p>
            </fieldset>
          )}

          {step === 1 && (
            <fieldset className="halo-choice">
              <legend>Choose a doctor</legend>
              <div className="halo-docs">
                {doctors.filter((x) => x.spec === spec).map((x) => (
                  <label key={x.id} className="halo-docpick" data-checked={doc === x.id}>
                    <input type="radio" name="doc" checked={doc === x.id} onChange={() => { setDoc(x.id); setTime(null); }} />
                    <DocAvatar d={x} size={52} />
                    <span className="halo-docpick__info">
                      <strong>{x.name}</strong>
                      <small>{x.title} · {x.years} years' experience</small>
                      <Stars value={x.rating} reviews={x.reviews} />
                      <small><Icon name="globe" size={14} />{x.langs.join(", ")}{x.video && <> · <Icon name="video" size={14} />Video visits</>}</small>
                    </span>
                    <span className="halo-docpick__next"><small>Next available</small><strong>{x.next}</strong></span>
                  </label>
                ))}
              </div>
              {doc && <button type="button" className="halo-link" onClick={() => go(`doctors/${doc}`)}>View {byId[doc].name}'s full profile</button>}
            </fieldset>
          )}

          {step === 2 && d && (
            <div className="halo-choice">
              <h2 className="halo-legend">Pick a time with {d.name}</h2>
              {d.video && <Segmented label="Visit type" value={type} onChange={setType} options={["In person", "Video"]} />}
              <div className="halo-days" role="radiogroup" aria-label="Date">
                {days.map((x) => (
                  <button key={x.key} role="radio" aria-checked={day === x.key} aria-label={x.long} onClick={() => { setDay(x.key); setTime(null); }}>
                    <small>{x.dow}</small><strong>{x.day}</strong><small>{x.mon}</small>
                  </button>
                ))}
              </div>
              <fieldset className="halo-slots">
                <legend>Available times on {dayObj.long}</legend>
                <div>
                  {slots.map((s) => (
                    <label key={s.time} data-taken={s.taken} data-checked={time === s.time}>
                      <input type="radio" name="slot" disabled={s.taken} checked={time === s.time} onChange={() => setTime(s.time)} aria-label={`${dayObj.long} at ${s.time}${s.taken ? ", unavailable" : ""}`} />
                      {s.time}
                    </label>
                  ))}
                </div>
                <p className="halo-muted halo-small"><span className="halo-key halo-key--taken" aria-hidden="true" />Crossed-out times are already booked.</p>
              </fieldset>
            </div>
          )}

          {step === 3 && d && (
            <div className="halo-choice">
              <h2 className="halo-legend">Confirm your visit</h2>
              <Textarea label="Reason for visit" rows={4} value={reason} onChange={(e) => setReason(e.target.value)} error={err} placeholder="For example: follow-up on blood pressure readings"
                hint="Only your care team sees this. It helps your doctor prepare." maxLength={300} />
              <p className="halo-small halo-muted tabular" aria-live="polite">{reason.length}/300</p>
              <Alert tone="info">Bring your insurance card and a list of current medicines. Arrive 10 minutes early for in-person visits.</Alert>
            </div>
          )}

          <div className="halo-book__nav">
            {step > 0 ? <Button variant="ghost" icon="arrowLeft" onClick={() => setStep(step - 1)}>Back</Button> : <span />}
            {step < 3 ? (
              <Button iconRight="arrowRight" disabled={(step === 0 && !spec) || (step === 1 && !doc) || (step === 2 && !time)} onClick={() => setStep(step + 1)}>Continue</Button>
            ) : (
              <Button onClick={confirm} loading={busy}>Confirm booking</Button>
            )}
          </div>
        </div>

        <aside className="halo-card halo-summary" aria-label="Booking summary">
          <h2 className="halo-card__title">Your booking</h2>
          <dl>
            <div><dt>Specialty</dt><dd>{spec ? specialties.find((s) => s.id === spec).name : "Not chosen yet"}</dd></div>
            <div><dt>Doctor</dt><dd>{d ? d.name : "Not chosen yet"}</dd></div>
            <div><dt>When</dt><dd>{time ? `${dayObj.long}, ${time}` : "Not chosen yet"}</dd></div>
            <div><dt>Visit</dt><dd>{d ? (type === "Video" ? "Video visit" : d.loc) : "—"}</dd></div>
          </dl>
          <p className="halo-small halo-muted"><Icon name="shield" size={16} />Covered by your plan. Typical co-pay $25.</p>
        </aside>
      </div>
    </div>
  );
}

/* ---------- Doctor profile ---------- */

function Doctor({ id, go, bookWith }) {
  const d = byId[id] || doctors[0];
  const days = useMemo(() => nextDays(3), []);
  const loading = useFakeLoad(500, [id]);
  return (
    <div className="halo-wrap halo-page">
      <button className="halo-back" onClick={() => go("book")}><Icon name="arrowLeft" size={18} />All doctors</button>
      <div className="halo-profile">
        <section className="halo-card halo-profile__head">
          <DocAvatar d={d} size={96} />
          <div>
            <h1>{d.name}</h1>
            <p className="halo-muted">{d.title} · {specialties.find((s) => s.id === d.spec).name}</p>
            <div className="halo-tags">
              <Stars value={d.rating} reviews={d.reviews} />
              <Badge><Icon name="globe" size={12} />{d.langs.join(", ")}</Badge>
              {d.video && <Badge tone="info"><Icon name="video" size={12} />Offers video visits</Badge>}
              <Badge>{d.years} years' experience</Badge>
            </div>
          </div>
          <Button size="lg" icon="calendar" onClick={() => bookWith(d.id)}>Book with Dr. {d.name.split(" ").pop()}</Button>
        </section>

        <section className="halo-card">
          <h2 className="halo-card__title">About</h2>
          <p>{d.about}</p>
          <h3 className="halo-h3">Areas of focus</h3>
          <ul className="halo-chips">{d.focus.map((f) => <li key={f}>{f}</li>)}</ul>
          <h3 className="halo-h3">Education & training</h3>
          <ul className="halo-list">{d.edu.map((e) => <li key={e}>{e}</li>)}</ul>
        </section>

        <aside className="halo-card halo-avail">
          <h2 className="halo-card__title"><Icon name="clock" size={20} />Upcoming availability</h2>
          {loading ? <Skeleton h={120} r={12} /> : days.map((x) => (
            <div key={x.key}>
              <p className="halo-small"><strong>{x.long}</strong></p>
              <div className="halo-avail__slots">
                {slotsFor(d.id, x.key).filter((s) => !s.taken).slice(0, 3).map((s) => <button key={s.time} onClick={() => bookWith(d.id)}>{s.time}</button>)}
              </div>
            </div>
          ))}
          <p className="halo-small halo-muted"><Icon name="mapPin" size={16} />{d.loc}</p>
        </aside>
      </div>
    </div>
  );
}

/* ---------- Records ---------- */

function RangeBar({ r }) {
  const max = Math.max(r.high * 1.4, r.value * 1.15);
  const pos = (v) => `${Math.min(100, (v / max) * 100)}%`;
  return (
    <div className="halo-range" aria-hidden="true">
      <span className="halo-range__ok" style={{ left: pos(r.low), width: `calc(${pos(r.high)} - ${pos(r.low)})` }} />
      <span className="halo-range__dot" data-status={r.status} style={{ left: pos(r.value) }} />
    </div>
  );
}

function Records({ go }) {
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState("r2");
  const loading = useFakeLoad(550, [tab]);
  const toast = useToast();
  const list = records.filter((r) => (tab === "all" || r.type === tab) && (!q.trim() || r.title.toLowerCase().includes(q.trim().toLowerCase())));
  const flagged = records.filter((r) => r.status && r.status !== "normal").length;

  return (
    <div className="halo-wrap halo-page">
      <div className="halo-row-between halo-wrapflex">
        <div><h1 className="halo-h1">Medical records</h1><p className="halo-muted">Results are explained in plain language. Ask your doctor if anything is unclear.</p></div>
        <Button variant="secondary" icon="download" onClick={() => toast("Records summary downloaded (PDF)")}>Download summary</Button>
      </div>
      {flagged > 0 && <Alert tone="warning">{flagged} results are outside the usual range. Your doctor has seen them; nothing needs to be done before your next appointment.</Alert>}
      <div className="halo-recordtools">
        <Tabs label="Record type" value={tab} onChange={setTab} tabs={[{ value: "all", label: "All" }, { value: "lab", label: "Lab results" }, { value: "visit", label: "Visits" }, { value: "immunisation", label: "Immunisations" }]} />
        <Input icon="search" label="Search records" placeholder="e.g. cholesterol" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <p className="sr-only" aria-live="polite">{loading ? "Loading records" : `${list.length} records`}</p>
      {loading ? (
        <div className="halo-records">{[0, 1, 2].map((i) => <div key={i} className="halo-card"><Skeleton h={18} w="40%" /><Skeleton h={14} w="25%" style={{ marginTop: 10 }} /></div>)}</div>
      ) : list.length === 0 ? (
        <EmptyState icon="file" title="No records found" action={<Button variant="secondary" onClick={() => { setQ(""); setTab("all"); }}>Clear search</Button>}>Try another word, or check a different record type.</EmptyState>
      ) : (
        <ul className="halo-records">
          {list.map((r) => {
            const isOpen = open === r.id;
            const doc = byId[r.by];
            return (
              <li key={r.id} className="halo-card halo-record" data-status={r.status || "none"}>
                <button className="halo-record__head" aria-expanded={isOpen} aria-controls={`rec-${r.id}`} onClick={() => setOpen(isOpen ? null : r.id)}>
                  <span className="halo-record__icon" aria-hidden="true"><Icon name={r.type === "lab" ? "heartPulse" : r.type === "visit" ? "stethoscope" : "shield"} size={20} /></span>
                  <span className="halo-record__title"><strong>{r.title}</strong><small>{r.date} · {doc.name}</small></span>
                  {r.type === "lab" && <span className="halo-record__val tabular">{r.value} <small>{r.unit}</small></span>}
                  {r.status && <StatusTag status={r.status} />}
                  <Icon name="chevronDown" size={20} className="halo-record__chev" />
                </button>
                {isOpen && (
                  <div className="halo-record__body" id={`rec-${r.id}`}>
                    {r.type === "lab" && (
                      <div className="halo-record__range">
                        <RangeBar r={r} />
                        <p className="halo-small halo-muted tabular">Your result: <strong>{r.value} {r.unit}</strong> · Usual range: {r.low}–{r.high} {r.unit}</p>
                      </div>
                    )}
                    <p className="halo-plain"><Icon name="info" size={18} /><span><strong>What this means: </strong>{r.plain}</span></p>
                    <div className="halo-actions">
                      <Button variant="secondary" size="sm" icon="message" onClick={() => toast(`Message started with ${doc.name}`)}>Ask Dr. {doc.name.split(" ").pop()} a question</Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------- Notifications ---------- */

function Notifications({ notes, setNotes, go }) {
  const [filter, setFilter] = useState("all");
  const toast = useToast();
  const list = notes.filter((n) => filter === "all" || n.unread);
  const unread = notes.filter((n) => n.unread).length;
  const read = (id) => setNotes((xs) => xs.map((x) => (x.id === id ? { ...x, unread: false } : x)));
  const act = (n) => {
    read(n.id);
    if (n.kind === "result") return go("records");
    toast(n.kind === "appointment" ? "Appointment confirmed. See you Friday." : n.kind === "med" ? "Refill requested from CVS Pharmacy" : "Reply opened");
  };
  const icon = { appointment: "calendar", result: "file", med: "pill", message: "message", info: "info" };

  return (
    <div className="halo-wrap halo-page halo-narrow">
      <div className="halo-row-between halo-wrapflex">
        <h1 className="halo-h1">Notifications</h1>
        <Button variant="ghost" icon="check" disabled={!unread} onClick={() => { setNotes((xs) => xs.map((x) => ({ ...x, unread: false }))); toast("All notifications marked as read"); }}>Mark all as read</Button>
      </div>
      <Segmented label="Show" value={filter} onChange={setFilter} options={[{ value: "all", label: "All" }, { value: "unread", label: `Unread (${unread})` }]} />
      {list.length === 0 ? (
        <EmptyState icon="bell" title="You're all caught up">New reminders and results will appear here.</EmptyState>
      ) : (
        <ul className="halo-notes" aria-live="polite">
          {list.map((n) => (
            <li key={n.id} className="halo-card halo-note" data-unread={n.unread}>
              <span className={`halo-note__icon halo-note__icon--${n.kind}`} aria-hidden="true"><Icon name={icon[n.kind]} size={20} /></span>
              <div className="halo-note__body">
                <div className="halo-row-between">
                  <h2>{n.unread && <span className="sr-only">Unread: </span>}{n.title}</h2>
                  <small className="halo-muted">{n.time}</small>
                </div>
                <p>{n.body}</p>
                <div className="halo-actions">
                  {n.action && <Button size="sm" variant={n.unread ? "primary" : "secondary"} onClick={() => act(n)}>{n.action}</Button>}
                  {n.unread && <Button size="sm" variant="ghost" onClick={() => read(n.id)}>Mark as read</Button>}
                </div>
              </div>
              {n.unread && <span className="halo-note__dot" aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
