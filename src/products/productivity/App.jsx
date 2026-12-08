import { useMemo, useState } from "react";
import { useSubRoute } from "../../lib/router.js";
import { Icon } from "../../ds/icons.jsx";
import { Button, IconButton, Input, Select, Textarea, Switch, Badge, Avatar, Modal, useToast, Segmented, Tabs, EmptyState, useFakeLoad, Skeleton } from "../../ds/components.jsx";
import { TODAY, team, ME, projects, COLUMNS, PRIORITIES, tasks as seedTasks, comments as seedComments, inbox as seedInbox } from "./data.js";
import "./tandem.css";

const BASE = "/app/productivity";
const person = Object.fromEntries(team.map((p) => [p.id, p]));
const DAY_MS = 864e5;
const daysUntil = (iso) => Math.round((Date.parse(iso) - Date.parse(TODAY)) / DAY_MS);
const isOverdue = (t) => t.status !== "done" && daysUntil(t.due) < 0;
const isAtRisk = (t) => !isOverdue(t) && (t.status === "todo" || t.status === "doing") && daysUntil(t.due) <= 2;
const shortDate = (iso) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const longDate = (iso) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });

function dueLabel(t) {
  const d = daysUntil(t.due);
  if (t.status === "done") return shortDate(t.due);
  if (d < 0) return `${-d} day${d === -1 ? "" : "s"} overdue`;
  if (d === 0) return "Due today";
  if (d === 1) return "Due tomorrow";
  return `Due ${shortDate(t.due)}`;
}

export default function TandemApp() {
  const [screen, go] = useSubRoute(BASE, "dashboard");
  const [tasks, setTasks] = useState(seedTasks);
  const [comments, setComments] = useState(seedComments);
  const [inbox, setInbox] = useState(seedInbox);
  const [openTask, setOpenTask] = useState(null);
  const [prefs, setPrefs] = useState({ theme: "light", density: "comfortable" });
  const toast = useToast();
  const tab = screen.split(/[/?]/)[0];
  const unread = inbox.filter((i) => i.unread).length;

  const updateTask = (id, patch) => setTasks((xs) => xs.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const moveTask = (id, status) => {
    const t = tasks.find((x) => x.id === id);
    if (!t || t.status === status) return;
    updateTask(id, { status, justMoved: Date.now() });
    toast(`Moved “${t.title}” to ${COLUMNS.find((c) => c.id === status).name}`);
  };
  const addComment = (taskId, text) => setComments((c) => ({ ...c, [taskId]: [...(c[taskId] || []), { id: "c" + Date.now(), who: ME, text, time: "Just now" }] }));
  const ctx = { tasks, setTasks, updateTask, moveTask, comments, addComment, setOpenTask, go, inbox, setInbox, prefs, setPrefs };

  const NAV = [["dashboard", "Dashboard", "grid"], ["board", "Board", "kanban"], ["calendar", "Calendar", "calendar"], ["inbox", "Inbox", "message"], ["settings", "Settings", "settings"]];
  let view;
  switch (tab) {
    case "board": view = <Board {...ctx} />; break;
    case "calendar": view = <Calendar {...ctx} />; break;
    case "inbox": view = <Inbox {...ctx} />; break;
    case "settings": view = <Settings {...ctx} />; break;
    default: view = <Dashboard {...ctx} />;
  }

  return (
    <div className="tandem" data-mode={prefs.theme} data-density={prefs.density}>
      <a className="tandem-skip" href="#tandem-main">Skip to content</a>
      <aside className="tandem-side">
        <div className="tandem-logo"><span aria-hidden="true"><i /><i /></span>Tandem</div>
        <nav aria-label="Main">
          {NAV.map(([k, l, ic]) => (
            <button key={k} className="tandem-nav" aria-current={tab === k ? "page" : undefined} onClick={() => go(k)}>
              <Icon name={ic} size={18} />{l}
              {k === "inbox" && unread > 0 && <span className="tandem-count" aria-label={`${unread} unread`}>{unread}</span>}
            </button>
          ))}
        </nav>
        <div className="tandem-projects">
          <p className="tandem-label">Projects</p>
          {projects.map((p, i) => (
            <button key={p.id} className="tandem-proj" aria-current={i === 0 ? "true" : undefined} onClick={() => i ? toast(`${p.name} is not part of this prototype`) : go("dashboard")}>
              <i style={{ background: p.color }} aria-hidden="true" />{p.name}
            </button>
          ))}
        </div>
        <div className="tandem-me"><Avatar name={person[ME].name} size={32} color={person[ME].color} /><span><strong>{person[ME].name}</strong><small>{person[ME].role}</small></span></div>
      </aside>

      <div className="tandem-main">
        <header className="tandem-top">
          <div className="tandem-top__title">
            <span className="tandem-dotlg" style={{ background: projects[0].color }} aria-hidden="true" />
            <div><strong>{projects[0].name}</strong><small>{projects[0].client} · due {shortDate(projects[0].due)}</small></div>
          </div>
          <div className="tandem-stack" aria-label={`Team: ${team.map((t) => t.name).join(", ")}`}>
            {team.map((p) => <Avatar key={p.id} name={p.name} size={30} color={p.color} />)}
          </div>
          <Button size="sm" icon="plus" onClick={() => go("board?new")} className="tandem-top__new">New task</Button>
        </header>
        <main id="tandem-main" className="tandem-content" tabIndex={-1}>{view}</main>
      </div>

      <nav className="tandem-tabbar" aria-label="Main">
        {NAV.filter(([k]) => k !== "settings").concat([["settings", "Me", "user"]]).map(([k, l, ic]) => (
          <button key={k} aria-current={tab === k ? "page" : undefined} onClick={() => go(k)}>
            <span><Icon name={ic} size={22} />{k === "inbox" && unread > 0 && <i aria-hidden="true">{unread}</i>}</span>{l}
          </button>
        ))}
      </nav>

      <TaskDetail task={tasks.find((t) => t.id === openTask)} onClose={() => setOpenTask(null)} {...ctx} />
    </div>
  );
}

/* ---------- shared ---------- */

function PriorityTag({ p }) {
  return <span className={`tandem-prio tandem-prio--${p}`}><Icon name="flag" size={12} />{PRIORITIES[p]}</span>;
}
function DueTag({ t }) {
  const tone = isOverdue(t) ? "overdue" : isAtRisk(t) ? "risk" : t.status === "done" ? "done" : "";
  return <span className={`tandem-due ${tone && `tandem-due--${tone}`}`}><Icon name={tone === "overdue" || tone === "risk" ? "alert" : "clock"} size={13} />{dueLabel(t)}{tone === "risk" && <span className="sr-only">, at risk</span>}</span>;
}
function PageHead({ title, sub, children }) {
  return <div className="tandem-head"><div><h1>{title}</h1>{sub && <p className="tandem-muted">{sub}</p>}</div>{children}</div>;
}

/* ---------- Dashboard ---------- */

function Dashboard({ tasks, setOpenTask, go }) {
  const loading = useFakeLoad(550);
  const done = tasks.filter((t) => t.status === "done").length;
  const pct = Math.round((done / tasks.length) * 100);
  const risky = tasks.filter((t) => isOverdue(t) || isAtRisk(t)).sort((a, b) => a.due.localeCompare(b.due));
  const week = tasks.filter((t) => t.status !== "done" && daysUntil(t.due) >= 0 && daysUntil(t.due) <= 6).sort((a, b) => a.due.localeCompare(b.due));
  const load = team.map((p) => ({ ...p, open: tasks.filter((t) => t.who === p.id && t.status !== "done").length }));
  const maxLoad = Math.max(...load.map((l) => l.open), 1);
  const r = 34, c = 2 * Math.PI * r;

  return (
    <>
      <PageHead title="Project dashboard" sub={`Aurora rebrand · ${daysUntil(projects[0].due)} days until client handover`} />
      <section className="tandem-stats" aria-label="Project summary">
        <article className="tandem-card tandem-progress">
          <svg viewBox="0 0 80 80" width="88" height="88" role="img" aria-label={`${pct}% of tasks complete`}>
            <circle cx="40" cy="40" r={r} className="tandem-ring__bg" />
            <circle cx="40" cy="40" r={r} className="tandem-ring__fg" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} transform="rotate(-90 40 40)" />
            <text x="40" y="40" dy="0.35em" textAnchor="middle" className="tandem-ring__txt">{pct}%</text>
          </svg>
          <div><h2>Overall progress</h2><p className="tandem-muted">{done} of {tasks.length} tasks done</p></div>
        </article>
        {[["Open tasks", tasks.filter((t) => t.status !== "done").length, "checkSquare", ""], ["Due this week", week.length, "calendar", ""], ["At risk or overdue", risky.length, "alert", "warn"]].map(([l, v, ic, tone]) => (
          <article key={l} className={`tandem-card tandem-stat ${tone && "tandem-stat--warn"}`}>
            <span className="tandem-stat__icon" aria-hidden="true"><Icon name={ic} size={20} /></span>
            <p className="tandem-stat__val tabular">{loading ? "–" : v}</p>
            <h2>{l}</h2>
          </article>
        ))}
      </section>

      <div className="tandem-dash">
        <section className="tandem-card tandem-panel" aria-labelledby="risk-h">
          <div className="tandem-row-between"><h2 id="risk-h"><Icon name="alert" size={18} className="tandem-coral" />Needs attention</h2><button className="tandem-link" onClick={() => go("board")}>Open board</button></div>
          {loading ? [0, 1, 2].map((i) => <Skeleton key={i} h={52} r={10} />) : risky.length === 0 ? (
            <EmptyState icon="check" title="Nothing at risk">Every task due in the next two days is already in review.</EmptyState>
          ) : (
            <ul className="tandem-rows">
              {risky.map((t) => (
                <li key={t.id}>
                  <button onClick={() => setOpenTask(t.id)}>
                    <Avatar name={person[t.who].name} size={30} color={person[t.who].color} />
                    <span className="tandem-rows__main"><strong>{t.title}</strong><small>{person[t.who].name} · {COLUMNS.find((c) => c.id === t.status).name}</small></span>
                    <DueTag t={t} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="tandem-card tandem-panel" aria-labelledby="load-h">
          <h2 id="load-h"><Icon name="users" size={18} />Team workload</h2>
          <ul className="tandem-load">
            {load.map((p) => (
              <li key={p.id}>
                <Avatar name={p.name} size={28} color={p.color} />
                <span className="tandem-load__name">{p.name.split(" ")[0]}</span>
                <span className="tandem-load__bar"><span style={{ width: `${(p.open / maxLoad) * 100}%`, background: p.color }} /></span>
                <span className="tabular tandem-load__n">{p.open} open</span>
              </li>
            ))}
          </ul>
          <p className="tandem-muted tandem-small">Zara has the most open work this week; consider moving menu boards to next sprint.</p>
        </section>

        <section className="tandem-card tandem-panel tandem-week" aria-labelledby="week-h">
          <div className="tandem-row-between"><h2 id="week-h"><Icon name="calendar" size={18} />This week</h2><button className="tandem-link" onClick={() => go("calendar")}>Calendar</button></div>
          <ol className="tandem-timeline">
            {week.map((t) => (
              <li key={t.id}>
                <span className="tandem-timeline__date"><strong>{new Date(t.due + "T00:00:00Z").getUTCDate()}</strong><small>{new Date(t.due + "T00:00:00Z").toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })}</small></span>
                <button onClick={() => setOpenTask(t.id)}><strong>{t.title}</strong><small><PriorityTag p={t.priority} /> {person[t.who].name}</small></button>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}

/* ---------- Board ---------- */

function Board({ tasks, moveTask, updateTask, setTasks, setOpenTask }) {
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);
  const [creating, setCreating] = useState(() => location.hash.includes("?new"));
  const [who, setWho] = useState("all");
  const toast = useToast();
  const shown = tasks.filter((t) => who === "all" || t.who === who);

  const complete = (t) => {
    const next = t.status === "done" ? "todo" : "done";
    updateTask(t.id, { status: next, justMoved: Date.now() });
    toast(next === "done" ? `Completed “${t.title}” 🎉` : `Reopened “${t.title}”`);
  };

  return (
    <>
      <PageHead title="Board" sub="Drag cards between columns, or use each card's menu.">
        <div className="tandem-head__tools">
          <Select label="Assignee" value={who} onChange={(e) => setWho(e.target.value)} options={[{ value: "all", label: "Everyone" }, ...team.map((p) => ({ value: p.id, label: p.name }))]} />
          <Button icon="plus" onClick={() => setCreating(true)}>New task</Button>
        </div>
      </PageHead>
      <div className="tandem-board">
        {COLUMNS.map((col) => {
          const items = shown.filter((t) => t.status === col.id);
          return (
            <section key={col.id} className="tandem-col" data-over={over === col.id && drag && tasks.find((t) => t.id === drag)?.status !== col.id} aria-labelledby={`col-${col.id}`}
              onDragOver={(e) => { e.preventDefault(); setOver(col.id); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(null); }}
              onDrop={(e) => { e.preventDefault(); moveTask(e.dataTransfer.getData("text/plain") || drag, col.id); setDrag(null); setOver(null); }}>
              <h2 id={`col-${col.id}`} className="tandem-col__head"><span className={`tandem-col__dot tandem-col__dot--${col.id}`} aria-hidden="true" />{col.name}<span className="tandem-col__n">{items.length}</span></h2>
              <ul className="tandem-cards">
                {items.map((t) => (
                  <li key={t.id + (t.justMoved || "")} className="tandem-task" data-done={t.status === "done"} data-dragging={drag === t.id} draggable
                    onDragStart={(e) => { setDrag(t.id); e.dataTransfer.setData("text/plain", t.id); e.dataTransfer.effectAllowed = "move"; }} onDragEnd={() => { setDrag(null); setOver(null); }}>
                    <div className="tandem-task__top">
                      <span className="tandem-tag">{t.tag}</span>
                      {(isOverdue(t) || isAtRisk(t)) && <Badge tone={isOverdue(t) ? "danger" : "warning"}>{isOverdue(t) ? "Overdue" : "At risk"}</Badge>}
                    </div>
                    <div className="tandem-task__title">
                      <button className="tandem-check" role="checkbox" aria-checked={t.status === "done"} aria-label={`Mark “${t.title}” ${t.status === "done" ? "not done" : "done"}`} onClick={() => complete(t)}>
                        <Icon name="check" size={14} strokeWidth={3} />
                      </button>
                      <button className="tandem-task__open" onClick={() => setOpenTask(t.id)}>{t.title}</button>
                    </div>
                    <div className="tandem-task__meta">
                      <DueTag t={t} />
                      <PriorityTag p={t.priority} />
                      <Avatar name={person[t.who].name} size={26} color={person[t.who].color} />
                    </div>
                    <label className="tandem-move">
                      <span className="sr-only">Move “{t.title}” to</span>
                      <select value={t.status} onChange={(e) => moveTask(t.id, e.target.value)}>
                        {COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.id === t.status ? `Status: ${c.name}` : `Move to ${c.name}`}</option>)}
                      </select>
                      <Icon name="chevronDown" size={14} />
                    </label>
                  </li>
                ))}
                {items.length === 0 && <li className="tandem-col__empty">{drag ? "Drop here" : "No tasks"}</li>}
              </ul>
            </section>
          );
        })}
      </div>
      <CreateTask open={creating} onClose={() => { setCreating(false); if (location.hash.includes("?new")) history.replaceState(null, "", "#" + BASE + "/board"); }}
        onCreate={(t) => { setTasks((xs) => [{ ...t, id: "t" + Date.now(), justMoved: Date.now() }, ...xs]); toast(`Created “${t.title}”`); }} />
    </>
  );
}

function CreateTask({ open, onClose, onCreate }) {
  const blank = { title: "", who: ME, due: "2026-12-11", priority: "med", status: "todo", tag: "Identity" };
  const [f, setF] = useState(blank);
  const [errs, setErrs] = useState({});
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const close = () => { setF(blank); setErrs({}); onClose(); };
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (f.title.trim().length < 3) er.title = "Give the task a title of at least 3 characters.";
    if (!f.due) er.due = "Choose a due date.";
    else if (daysUntil(f.due) < 0) er.due = "The due date can't be in the past.";
    setErrs(er);
    if (Object.keys(er).length) return;
    onCreate({ ...f, title: f.title.trim() }); close();
  };
  return (
    <Modal open={open} onClose={close} title="New task" footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button type="submit" form="new-task">Create task</Button></>}>
      <form id="new-task" className="tandem-form" onSubmit={submit} noValidate>
        <Input label="Title" placeholder="e.g. Export icon set" value={f.title} onChange={set("title")} error={errs.title} autoFocus />
        <div className="tandem-form__row">
          <Select label="Assignee" value={f.who} onChange={set("who")} options={team.map((p) => ({ value: p.id, label: p.name }))} />
          <Input label="Due date" type="date" value={f.due} onChange={set("due")} error={errs.due} min={TODAY} />
        </div>
        <div className="tandem-form__row">
          <Select label="Priority" value={f.priority} onChange={set("priority")} options={Object.entries(PRIORITIES).map(([value, label]) => ({ value, label }))} />
          <Select label="Column" value={f.status} onChange={set("status")} options={COLUMNS.map((c) => ({ value: c.id, label: c.name }))} />
        </div>
      </form>
    </Modal>
  );
}

function TaskDetail({ task, onClose, comments, addComment, moveTask }) {
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  if (!task) return null;
  const list = comments[task.id] || [];
  const post = (e) => {
    e.preventDefault();
    if (!text.trim()) return setErr("Write a comment first.");
    addComment(task.id, text.trim()); setText(""); setErr("");
  };
  return (
    <Modal open onClose={() => { setText(""); setErr(""); onClose(); }} title={task.title}>
      <div className="tandem-detail">
        <dl className="tandem-detail__facts">
          <div><dt>Status</dt><dd>
            <label className="tandem-move tandem-move--inline"><span className="sr-only">Status</span>
              <select value={task.status} onChange={(e) => moveTask(task.id, e.target.value)}>{COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><Icon name="chevronDown" size={14} />
            </label></dd></div>
          <div><dt>Assignee</dt><dd className="tandem-inline"><Avatar name={person[task.who].name} size={24} color={person[task.who].color} />{person[task.who].name}</dd></div>
          <div><dt>Due</dt><dd><DueTag t={task} /></dd></div>
          <div><dt>Priority</dt><dd><PriorityTag p={task.priority} /></dd></div>
        </dl>
        <h3 className="tandem-h3">Comments ({list.length})</h3>
        {list.length === 0 && <p className="tandem-muted tandem-small">No comments yet. Start the conversation.</p>}
        <ul className="tandem-comments" aria-live="polite">
          {list.map((c) => (
            <li key={c.id}>
              <Avatar name={person[c.who].name} size={30} color={person[c.who].color} />
              <div><p><strong>{person[c.who].name}</strong> <small>{c.time}</small></p><p>{c.text.split(/(@\w+)/).map((s, i) => s.startsWith("@") ? <mark key={i}>{s}</mark> : s)}</p></div>
            </li>
          ))}
        </ul>
        <form className="tandem-reply" onSubmit={post}>
          <Textarea label="Add a comment" rows={2} value={text} onChange={(e) => setText(e.target.value)} error={err} placeholder="Type @ to mention a teammate" />
          <Button type="submit" size="sm" icon="send">Post</Button>
        </form>
      </div>
    </Modal>
  );
}

/* ---------- Calendar ---------- */

function Calendar({ tasks, setOpenTask }) {
  const [month, setMonth] = useState(11); // December
  const [sel, setSel] = useState(TODAY);
  const year = month > 11 ? 2027 : 2026;
  const m = month % 12;
  const first = new Date(Date.UTC(year, m, 1));
  const offset = (first.getUTCDay() + 6) % 7; // Monday first
  const days = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => `${year}-${String(m + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`)];
  while (cells.length % 7) cells.push(null);
  const byDay = useMemo(() => tasks.reduce((a, t) => ((a[t.due] ||= []).push(t), a), {}), [tasks]);
  const agenda = byDay[sel] || [];
  const title = first.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <>
      <PageHead title="Calendar" sub="Task due dates for Aurora rebrand" />
      <div className="tandem-cal">
        <section className="tandem-card tandem-cal__grid" aria-labelledby="cal-title">
          <div className="tandem-row-between">
            <h2 id="cal-title" aria-live="polite">{title}</h2>
            <div className="tandem-inline tandem-nowrap">
              <IconButton icon="chevronLeft" label="Previous month" onClick={() => setMonth((x) => Math.max(10, x - 1))} disabled={month <= 10} />
              <Button variant="secondary" size="sm" onClick={() => { setMonth(11); setSel(TODAY); }}>Today</Button>
              <IconButton icon="chevronRight" label="Next month" onClick={() => setMonth((x) => Math.min(13, x + 1))} disabled={month >= 13} />
            </div>
          </div>
          <div className="tandem-month" role="grid" aria-label={title}>
            <div role="row" className="tandem-month__dow">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span role="columnheader" key={d}>{d}</span>)}</div>
            {Array.from({ length: cells.length / 7 }, (_, w) => (
              <div role="row" key={w} className="tandem-month__week">
                {cells.slice(w * 7, w * 7 + 7).map((iso, i) => iso ? (
                  <button role="gridcell" key={iso} className="tandem-day" aria-selected={sel === iso} data-today={iso === TODAY} data-weekend={i > 4}
                    aria-label={`${longDate(iso)}${iso === TODAY ? ", today" : ""}: ${(byDay[iso] || []).length} task${(byDay[iso] || []).length === 1 ? "" : "s"} due`} onClick={() => setSel(iso)}>
                    <span className="tandem-day__n">{+iso.slice(8)}</span>
                    <span className="tandem-day__items" aria-hidden="true">
                      {(byDay[iso] || []).slice(0, 2).map((t) => <span key={t.id} className="tandem-chip" data-done={t.status === "done"} style={{ "--who": person[t.who].color }}>{t.title}</span>)}
                      {(byDay[iso] || []).length > 2 && <span className="tandem-more">+{byDay[iso].length - 2} more</span>}
                    </span>
                    <span className="tandem-day__dots" aria-hidden="true">{(byDay[iso] || []).map((t) => <i key={t.id} style={{ background: person[t.who].color }} />)}</span>
                  </button>
                ) : <span key={"e" + i} className="tandem-day tandem-day--empty" role="gridcell" aria-hidden="true" />)}
              </div>
            ))}
          </div>
        </section>
        <aside className="tandem-card tandem-panel tandem-agenda" aria-labelledby="agenda-h">
          <h2 id="agenda-h">{sel === TODAY ? "Today" : longDate(sel)}</h2>
          {sel === TODAY && <p className="tandem-muted tandem-small">{longDate(sel)}</p>}
          {agenda.length === 0 ? (
            <EmptyState icon="calendar" title="Nothing due">A clear day. Pick another date to see what's due.</EmptyState>
          ) : (
            <ul className="tandem-rows">
              {agenda.map((t) => (
                <li key={t.id}><button onClick={() => setOpenTask(t.id)}>
                  <Avatar name={person[t.who].name} size={30} color={person[t.who].color} />
                  <span className="tandem-rows__main"><strong>{t.title}</strong><small>{person[t.who].name} · {COLUMNS.find((c) => c.id === t.status).name}</small></span>
                  <PriorityTag p={t.priority} />
                </button></li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </>
  );
}

/* ---------- Inbox ---------- */

function Inbox({ inbox, setInbox, tasks, setOpenTask, addComment }) {
  const [filter, setFilter] = useState("all");
  const [replying, setReplying] = useState(null);
  const [text, setText] = useState("");
  const toast = useToast();
  const list = inbox.filter((i) => filter === "all" || (filter === "mentions" ? i.kind === "mention" : i.unread));
  const unread = inbox.filter((i) => i.unread).length;
  const mark = (id) => setInbox((xs) => xs.map((x) => (x.id === id ? { ...x, unread: false } : x)));
  const verb = { mention: "mentioned you on", comment: "commented on", assign: "", status: "" };

  return (
    <>
      <PageHead title="Inbox" sub="Mentions, comments and updates on your tasks">
        <Button variant="ghost" icon="check" disabled={!unread} onClick={() => { setInbox((xs) => xs.map((x) => ({ ...x, unread: false }))); toast("Inbox cleared"); }}>Mark all as read</Button>
      </PageHead>
      <Tabs label="Filter inbox" value={filter} onChange={setFilter} tabs={[{ value: "all", label: "All" }, { value: "unread", label: `Unread (${unread})` }, { value: "mentions", label: "Mentions" }]} />
      {list.length === 0 ? (
        <EmptyState icon="message" title="Inbox zero">You're up to date. New mentions will show up here.</EmptyState>
      ) : (
        <ul className="tandem-inbox">
          {list.map((i) => {
            const t = tasks.find((x) => x.id === i.task);
            const p = person[i.who];
            return (
              <li key={i.id} className="tandem-card tandem-msg" data-unread={i.unread}>
                <Avatar name={p.name} size={38} color={p.color} />
                <div className="tandem-msg__body">
                  <p className="tandem-msg__line">
                    {i.unread && <span className="sr-only">Unread. </span>}
                    <strong>{p.name}</strong> {verb[i.kind] ? <>{verb[i.kind]} <button className="tandem-link" onClick={() => { mark(i.id); setOpenTask(t.id); }}>{t.title}</button></> : i.text}
                    <small> · {i.time}</small>
                  </p>
                  {verb[i.kind] && <blockquote>{i.text.split(/(@\w+)/).map((s, k) => s.startsWith("@") ? <mark key={k}>{s}</mark> : s)}</blockquote>}
                  {replying === i.id ? (
                    <form className="tandem-reply" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; addComment(t.id, text.trim()); mark(i.id); setReplying(null); setText(""); toast(`Reply posted on “${t.title}”`); }}>
                      <Textarea label={`Reply to ${p.name.split(" ")[0]}`} rows={2} value={text} onChange={(e) => setText(e.target.value)} autoFocus />
                      <div className="tandem-inline"><Button size="sm" variant="ghost" type="button" onClick={() => setReplying(null)}>Cancel</Button><Button size="sm" type="submit" icon="send" disabled={!text.trim()}>Reply</Button></div>
                    </form>
                  ) : (
                    <div className="tandem-inline">
                      {verb[i.kind] && <Button size="sm" variant="secondary" icon="message" onClick={() => { setReplying(i.id); setText(""); }}>Reply</Button>}
                      <Button size="sm" variant="ghost" onClick={() => { mark(i.id); setOpenTask(t.id); }}>Open task</Button>
                      {i.unread && <Button size="sm" variant="ghost" onClick={() => mark(i.id)}>Mark read</Button>}
                    </div>
                  )}
                </div>
                {i.unread && <span className="tandem-msg__dot" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

/* ---------- Settings ---------- */

function Settings({ prefs, setPrefs }) {
  const [profile, setProfile] = useState({ name: person[ME].name, email: "mateo@tandem.studio", title: person[ME].role });
  const [notif, setNotif] = useState({ mentions: true, assign: true, digest: false });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const save = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) return setErr("Enter a valid email address.");
    setErr(""); setBusy(true);
    setTimeout(() => { setBusy(false); toast("Profile saved"); }, 700);
  };
  return (
    <>
      <PageHead title="Settings" sub="Your profile and how Tandem looks and notifies you" />
      <div className="tandem-settings">
        <form className="tandem-card tandem-panel" onSubmit={save}>
          <h2>Profile</h2>
          <div className="tandem-profile"><Avatar name={profile.name || "?"} size={64} color={person[ME].color} /><Button variant="secondary" size="sm" type="button" onClick={() => toast("Photo upload is not part of this prototype")}>Change photo</Button></div>
          <div className="tandem-form__row">
            <Input label="Full name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            <Input label="Job title" value={profile.title} onChange={(e) => setProfile({ ...profile, title: e.target.value })} />
          </div>
          <Input label="Email" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} error={err} />
          <div><Button type="submit" loading={busy}>Save profile</Button></div>
        </form>
        <section className="tandem-card tandem-panel">
          <h2>Appearance</h2>
          <div className="tandem-setting"><div><strong>Theme</strong><p className="tandem-muted tandem-small">Applies to this workspace immediately.</p></div>
            <Segmented label="Theme" value={prefs.theme} onChange={(v) => setPrefs({ ...prefs, theme: v })} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} /></div>
          <div className="tandem-setting"><div><strong>Density</strong><p className="tandem-muted tandem-small">Compact fits more cards on the board.</p></div>
            <Segmented label="Density" value={prefs.density} onChange={(v) => setPrefs({ ...prefs, density: v })} options={[{ value: "comfortable", label: "Comfortable" }, { value: "compact", label: "Compact" }]} /></div>
        </section>
        <section className="tandem-card tandem-panel">
          <h2>Notifications</h2>
          <Switch label="Mentions" description="When someone @mentions you in a comment." checked={notif.mentions} onChange={(e) => { setNotif({ ...notif, mentions: e.target.checked }); toast(`Mention notifications ${e.target.checked ? "on" : "off"}`); }} />
          <Switch label="Assignments" description="When a task is assigned to you." checked={notif.assign} onChange={(e) => { setNotif({ ...notif, assign: e.target.checked }); toast(`Assignment notifications ${e.target.checked ? "on" : "off"}`); }} />
          <Switch label="Daily digest" description="One email at 8 AM with what's due today." checked={notif.digest} onChange={(e) => { setNotif({ ...notif, digest: e.target.checked }); toast(`Daily digest ${e.target.checked ? "on" : "off"}`); }} />
        </section>
      </div>
    </>
  );
}
