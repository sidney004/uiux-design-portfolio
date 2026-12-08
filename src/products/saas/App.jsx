import { useEffect, useMemo, useRef, useState } from "react";
import { useSubRoute } from "../../lib/router.js";
import { Icon } from "../../ds/icons.jsx";
import {
  Button, IconButton, Input, Select, Switch, Badge, Avatar, Modal, useToast, Skeleton, Progress, EmptyState, Alert, Segmented, Tabs, useFakeLoad, money,
} from "../../ds/components.jsx";
import { RANGES, SEGMENTS, getSeries, getKpis, getChannels, getFeatures, funnel, reports, ROLES, members as seedMembers } from "./data.js";
import "./pulse.css";

const BASE = "/app/saas";
const NAV = [["overview", "Overview", "grid"], ["reports", "Reports", "file"], ["users", "Users", "users"], ["settings", "Settings", "settings"]];
const nf = new Intl.NumberFormat("en-US");

function fmtVal(v, f) {
  if (f === "pct") return `${v.toFixed(1)}%`;
  if (f === "usd") return money(v).replace(/\.00$/, "");
  return nf.format(v);
}

export default function PulseApp() {
  const [screen, go] = useSubRoute(BASE, "overview");
  const [nav, setNav] = useState(false);
  const [range, setRange] = useState("30d");
  const [segment, setSegment] = useState("all");
  const tab = screen.split("/")[0];
  const filters = { range, setRange, segment, setSegment };

  useEffect(() => setNav(false), [tab]);

  let view;
  switch (tab) {
    case "reports": view = <Reports {...filters} />; break;
    case "users": view = <Users />; break;
    case "settings": view = <Settings />; break;
    default: view = <Overview {...filters} />;
  }

  return (
    <div className="pulse">
      <a href="#pulse-main" className="pulse-skip">Skip to content</a>
      <aside className="pulse-side" data-open={nav}>
        <div className="pulse-brand">
          <span className="pulse-brand__mark" aria-hidden="true"><Icon name="zap" size={16} strokeWidth={2.2} /></span>
          Pulseboard
        </div>
        <button className="pulse-ws" aria-label="Workspace: Northwind, switch workspace">
          <Avatar name="North Wind" size={28} color="#0f172a" />
          <span><strong>Northwind</strong><small>Growth plan</small></span>
          <Icon name="chevronDown" size={16} />
        </button>
        <nav aria-label="Main">
          {NAV.map(([k, label, icon]) => (
            <button key={k} className="pulse-nav" aria-current={tab === k ? "page" : undefined} onClick={() => go(k)}>
              <Icon name={icon} size={18} />{label}
            </button>
          ))}
        </nav>
        <div className="pulse-side__foot">
          <div className="pulse-usage">
            <div className="pulse-row-between"><span>Events this month</span><strong className="tabular">7.4M / 10M</strong></div>
            <Progress value={74} label="Event quota used" />
          </div>
        </div>
      </aside>
      {nav && <div className="pulse-scrim" onClick={() => setNav(false)} aria-hidden="true" />}

      <div className="pulse-main">
        <header className="pulse-top">
          <IconButton icon="menu" label="Open navigation" className="pulse-menu" onClick={() => setNav(true)} />
          <div className="pulse-search">
            <Icon name="search" size={18} />
            <input aria-label="Search dashboards, reports and people" placeholder="Search dashboards, reports, people…" />
            <kbd>/</kbd>
          </div>
          <div className="pulse-top__actions">
            <IconButton icon="bell" label="Notifications (2 unread)" />
            <Avatar name="Priya Shah" size={34} color="#4f46e5" />
          </div>
        </header>
        <main id="pulse-main" className="pulse-content" tabIndex={-1}>{view}</main>
      </div>
    </div>
  );
}

/* ---------- shared bits ---------- */

function PageHead({ title, sub, children }) {
  return (
    <div className="pulse-head">
      <div><h1>{title}</h1>{sub && <p className="pulse-muted">{sub}</p>}</div>
      {children && <div className="pulse-head__actions">{children}</div>}
    </div>
  );
}

function FilterBar({ range, setRange, segment, setSegment }) {
  return (
    <div className="pulse-filters" role="group" aria-label="Filters applied to every chart on this page">
      <Segmented label="Date range" options={RANGES} value={range} onChange={setRange} />
      <div className="pulse-filters__seg">
        <Select label="Segment" options={SEGMENTS.map((s) => ({ value: s.value, label: s.label }))} value={segment} onChange={(e) => setSegment(e.target.value)} />
      </div>
      <span className="pulse-filters__note"><Icon name="info" size={14} />Compared with the previous {RANGES.find((r) => r.value === range).label}</span>
    </div>
  );
}

function useWidth() {
  const ref = useRef(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

function Delta({ value, prev, format }) {
  if (!prev) return <span className="pulse-delta">No comparison</span>;
  const pct = ((value - prev) / prev) * 100;
  const up = pct >= 0;
  return (
    <span className={`pulse-delta ${up ? "is-up" : "is-down"}`}>
      <Icon name={up ? "trendUp" : "trendDown"} size={14} />
      <span className="tabular">{up ? "+" : "−"}{Math.abs(pct).toFixed(1)}%</span>
      <span className="sr-only">{up ? "increase" : "decrease"} versus previous period ({fmtVal(prev, format)})</span>
    </span>
  );
}

function Sparkline({ data, up }) {
  const w = 120, h = 36;
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - 3 - ((v - min) / (max - min || 1)) * (h - 6)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
  return (
    <svg className="pulse-spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true" data-up={up}>
      <path d={`${d}L${w},${h}L0,${h}Z`} className="pulse-spark__area" />
      <path d={d} className="pulse-spark__line" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* ---------- line chart with crosshair, tooltip and keyboard support ---------- */

function LineChart({ labels, series, height = 260, format = "int" }) {
  const [ref, w] = useWidth();
  const [i, setI] = useState(null);
  const pad = { l: 48, r: 16, t: 16, b: 28 };
  const iw = w - pad.l - pad.r, ih = height - pad.t - pad.b;
  const all = series.flatMap((s) => s.data);
  const max = niceMax(Math.max(...all));
  const x = (k) => pad.l + (k / (labels.length - 1)) * iw;
  const y = (v) => pad.t + ih - (v / max) * ih;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const step = Math.ceil(labels.length / Math.max(2, Math.floor(iw / 72)));
  const pick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = Math.round(((e.clientX - r.left - pad.l) / iw) * (labels.length - 1));
    setI(Math.max(0, Math.min(labels.length - 1, k)));
  };
  const onKey = (e) => {
    if (e.key === "ArrowRight") { setI((k) => Math.min(labels.length - 1, (k ?? -1) + 1)); e.preventDefault(); }
    if (e.key === "ArrowLeft") { setI((k) => Math.max(0, (k ?? labels.length) - 1)); e.preventDefault(); }
    if (e.key === "Escape") setI(null);
  };
  const tipStyle = i == null ? {} : x(i) < w / 2 ? { left: x(i) + 14 } : { right: w - x(i) + 14 };

  return (
    <div className="pulse-chart" ref={ref}>
      <svg width={w} height={height} role="img" tabIndex={0} onKeyDown={onKey} onBlur={() => setI(null)}
        aria-label={`Line chart. Use left and right arrow keys to read values. ${series.map((s) => `${s.name}: ${fmtVal(s.data[s.data.length - 1], format)} on ${labels[labels.length - 1]}`).join(". ")}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} className="pulse-grid" />
            <text x={pad.l - 8} y={y(t)} dy="0.32em" textAnchor="end" className="pulse-axis">{compact(t)}</text>
          </g>
        ))}
        {labels.map((l, k) => (k % step === 0 || k === labels.length - 1) && (k === labels.length - 1 || labels.length - 1 - k >= step / 2) ? (
          <text key={l + k} x={x(k)} y={height - 8} textAnchor="middle" className="pulse-axis">{l}</text>
        ) : null)}
        {series.map((s) => (
          <path key={s.name} d={s.data.map((v, k) => `${k ? "L" : "M"}${x(k).toFixed(1)},${y(v).toFixed(1)}`).join("")}
            className="pulse-line" style={{ stroke: s.color }} strokeDasharray={s.dashed ? "4 4" : undefined} />
        ))}
        {i != null && (
          <g>
            <line x1={x(i)} x2={x(i)} y1={pad.t} y2={pad.t + ih} className="pulse-crosshair" />
            {series.map((s) => <circle key={s.name} cx={x(i)} cy={y(s.data[i])} r={5} className="pulse-dot" style={{ fill: s.color }} />)}
          </g>
        )}
        <rect x={pad.l} y={pad.t} width={iw} height={ih} fill="transparent" onPointerMove={pick} onPointerLeave={() => setI(null)} />
      </svg>
      {i != null && (
        <div className="pulse-tip" style={tipStyle} role="presentation">
          <strong>{labels[i]}</strong>
          {series.map((s) => (
            <div key={s.name}><i style={{ background: s.color }} />{s.name}<span className="tabular">{fmtVal(s.data[i], format)}</span></div>
          ))}
        </div>
      )}
    </div>
  );
}

function niceMax(v) {
  const p = 10 ** Math.floor(Math.log10(v || 1));
  return Math.ceil((v * 1.1) / p) * p;
}
function compact(v) {
  return v >= 1e6 ? `${+(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${+(v / 1e3).toFixed(1)}k` : `${Math.round(v)}`;
}

function BarList({ items, format = "int", suffix = "" }) {
  const max = Math.max(...items.map((d) => d.value));
  const [hover, setHover] = useState(null);
  return (
    <ul className="pulse-bars">
      {items.map((d) => (
        <li key={d.name} onPointerEnter={() => setHover(d.name)} onPointerLeave={() => setHover(null)} data-dim={hover && hover !== d.name}>
          <span className="pulse-bars__label">{d.name}</span>
          <span className="pulse-bars__track"><span style={{ width: `${(d.value / max) * 100}%` }} /></span>
          <span className="pulse-bars__val tabular">{fmtVal(d.value, format)}{suffix}</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Overview ---------- */

function Overview(props) {
  const { range, segment } = props;
  const loading = useFakeLoad(650, [range, segment]);
  const kpis = useMemo(() => getKpis(range, segment), [range, segment]);
  const s = useMemo(() => getSeries(range, segment), [range, segment]);
  const channels = useMemo(() => getChannels(range, segment), [range, segment]);
  const features = useMemo(() => getFeatures(segment), [segment]);
  const [table, setTable] = useState(false);
  const toast = useToast();
  const segLabel = SEGMENTS.find((x) => x.value === segment).label;
  const series = [
    { name: "This period", data: s.current, color: "var(--chart-1)" },
    { name: "Previous period", data: s.previous, color: "var(--c-text-3)", dashed: true },
  ];
  const change = ((kpis[0].value - kpis[0].prev) / kpis[0].prev) * 100;

  return (
    <>
      <PageHead title="Overview" sub="Northwind · product analytics">
        <Button variant="secondary" icon="download" onClick={() => toast("Snapshot copied as a shareable link")}>Share snapshot</Button>
      </PageHead>
      <FilterBar {...props} />

      <section className="pulse-kpis" aria-label="Key metrics" aria-busy={loading}>
        {kpis.map((k) => (
          <article className="pulse-card pulse-kpi" key={k.id}>
            <h2 className="pulse-kpi__label">{k.label}</h2>
            {loading ? (
              <><Skeleton w="60%" h={30} /><Skeleton w="40%" h={14} style={{ marginTop: 10 }} /></>
            ) : k.id === "conv" && segment === "free" ? (
              <p className="pulse-muted pulse-small">Not applicable to the Free segment.</p>
            ) : (
              <>
                <p className="pulse-kpi__value tabular">{fmtVal(k.value, k.format)}</p>
                <div className="pulse-row-between">
                  <Delta value={k.value} prev={k.prev} format={k.format} />
                  <Sparkline data={k.spark} up={k.value >= k.prev} />
                </div>
              </>
            )}
          </article>
        ))}
      </section>

      <section className="pulse-card pulse-panel" aria-labelledby="au-title">
        <div className="pulse-panel__head">
          <div>
            <h2 id="au-title">Active users</h2>
            <p className="pulse-muted pulse-small">
              {loading ? "Loading…" : `${segLabel}: average ${nf.format(kpis[0].value)} a ${range === "90d" ? "week" : "day"}, ${change >= 0 ? "up" : "down"} ${Math.abs(change).toFixed(1)}% on the previous period.`}
            </p>
          </div>
          <div className="pulse-legend" aria-hidden="true">
            <span><i style={{ background: "var(--chart-1)" }} />This period</span>
            <span><i className="is-dashed" />Previous period</span>
          </div>
          <Button variant="ghost" size="sm" icon={table ? "chart" : "list"} onClick={() => setTable((t) => !t)} aria-pressed={table}>
            {table ? "Show chart" : "Show table"}
          </Button>
        </div>
        {loading ? <Skeleton h={260} r={8} /> : table ? (
          <div className="pulse-tablewrap pulse-tablewrap--scroll">
            <table className="pulse-table">
              <caption className="sr-only">Active users by {range === "90d" ? "week" : "day"}</caption>
              <thead><tr><th scope="col">Date</th><th scope="col" className="num">This period</th><th scope="col" className="num">Previous period</th></tr></thead>
              <tbody>{s.labels.map((l, k) => <tr key={l}><td>{l}</td><td className="num tabular">{nf.format(s.current[k])}</td><td className="num tabular">{nf.format(s.previous[k])}</td></tr>)}</tbody>
            </table>
          </div>
        ) : <LineChart labels={s.labels} series={series} />}
      </section>

      <div className="pulse-split">
        <section className="pulse-card pulse-panel" aria-labelledby="ch-title">
          <div className="pulse-panel__head"><div><h2 id="ch-title">Sign-ups by channel</h2><p className="pulse-muted pulse-small">Where new accounts came from</p></div></div>
          {loading ? <Skeleton h={200} r={8} /> : <BarList items={channels} />}
        </section>
        <section className="pulse-card pulse-panel" aria-labelledby="ft-title">
          <div className="pulse-panel__head"><div><h2 id="ft-title">Feature adoption</h2><p className="pulse-muted pulse-small">Share of active accounts using each feature</p></div></div>
          {loading ? <Skeleton h={200} r={8} /> : <BarList items={features} format="raw" suffix="%" />}
        </section>
      </div>
    </>
  );
}

/* ---------- Reports ---------- */

function Reports(props) {
  const [tab, setTab] = useState("all");
  const [exporting, setExporting] = useState(null);
  const list = reports.filter((r) => tab === "all" || (tab === "mine" ? r.mine : r.schedule));
  const top = funnel[0].value;

  return (
    <>
      <PageHead title="Reports" sub="Saved analyses you can share or schedule">
        <Button icon="plus" onClick={() => {}}>New report</Button>
      </PageHead>
      <FilterBar {...props} />

      <section className="pulse-card pulse-panel" aria-labelledby="fn-title">
        <div className="pulse-panel__head">
          <div><h2 id="fn-title">Trial activation funnel</h2><p className="pulse-muted pulse-small">3.3% of pricing-page visitors converted to paid. The biggest drop is between “Connected data” and “Invited a teammate”.</p></div>
        </div>
        <ol className="pulse-funnel">
          {funnel.map((f, k) => {
            const prev = k ? funnel[k - 1].value : f.value;
            const drop = k ? 100 - (f.value / prev) * 100 : 0;
            return (
              <li key={f.step}>
                <div className="pulse-funnel__label"><span>{f.step}</span><strong className="tabular">{nf.format(f.value)}</strong></div>
                <div className="pulse-funnel__track"><span style={{ width: `${Math.max(2, (f.value / top) * 100)}%` }} /></div>
                <div className="pulse-funnel__meta tabular">
                  {k === 0 ? "100%" : `${((f.value / top) * 100).toFixed(1)}% of start`}
                  {k > 0 && <span className={drop > 45 ? "is-warn" : ""}>−{drop.toFixed(0)}% from previous step</span>}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="pulse-card pulse-panel" aria-labelledby="sr-title">
        <div className="pulse-panel__head">
          <h2 id="sr-title">Saved reports</h2>
          <Tabs label="Filter reports" value={tab} onChange={setTab} tabs={[{ value: "all", label: "All" }, { value: "mine", label: "Created by me" }, { value: "scheduled", label: "Scheduled" }]} />
        </div>
        <ul className="pulse-reports">
          {list.map((r) => (
            <li key={r.id}>
              <span className="pulse-reports__icon" aria-hidden="true"><Icon name={r.kind === "Funnel" ? "filter" : r.kind === "Table" ? "list" : "chart"} size={18} /></span>
              <div className="pulse-reports__info">
                <strong>{r.name}</strong>
                <span className="pulse-muted pulse-small">{r.owner} · updated {r.updated}</span>
              </div>
              {r.schedule ? <Badge tone="info"><Icon name="clock" size={12} />{r.schedule}</Badge> : <Badge>Manual</Badge>}
              <Button variant="secondary" size="sm" icon="download" onClick={() => setExporting(r)} aria-label={`Export ${r.name}`}>Export</Button>
            </li>
          ))}
        </ul>
      </section>
      <ExportModal report={exporting} onClose={() => setExporting(null)} />
    </>
  );
}

function ExportModal({ report, onClose }) {
  const [format, setFormat] = useState("pdf");
  const [progress, setProgress] = useState(null);
  const toast = useToast();
  useEffect(() => { if (report) { setProgress(null); setFormat("pdf"); } }, [report]);
  useEffect(() => {
    if (progress == null || progress >= 100) return;
    const t = setTimeout(() => setProgress((p) => Math.min(100, p + 9 + Math.random() * 14)), 160);
    return () => clearTimeout(t);
  }, [progress]);
  const done = progress >= 100;
  return (
    <Modal open={!!report} onClose={onClose} title={done ? "Export ready" : `Export “${report?.name}”`}
      footer={done ? (
        <><Button variant="secondary" onClick={onClose}>Close</Button><Button icon="download" onClick={() => { toast(`${report.name}.${format} downloaded`); onClose(); }}>Download .{format}</Button></>
      ) : (
        <><Button variant="secondary" onClick={onClose} disabled={progress != null}>Cancel</Button><Button onClick={() => setProgress(0)} loading={progress != null}>{progress != null ? "Exporting…" : "Export"}</Button></>
      )}>
      {progress == null ? (
        <fieldset className="pulse-radio">
          <legend>Format</legend>
          {[["pdf", "PDF", "Charts and summary, ready to share"], ["csv", "CSV", "Raw rows for spreadsheets"], ["png", "PNG", "Chart images for slides"]].map(([v, l, d]) => (
            <label key={v} data-checked={format === v}>
              <input type="radio" name="fmt" value={v} checked={format === v} onChange={() => setFormat(v)} />
              <span><strong>{l}</strong><small>{d}</small></span>
            </label>
          ))}
        </fieldset>
      ) : (
        <div className="pulse-export">
          {done ? <Alert tone="success">Your {format.toUpperCase()} is ready. Links expire after 24 hours.</Alert> : <p className="pulse-muted">Rendering charts and compiling data…</p>}
          <Progress value={progress} label="Export progress" />
          <p className="pulse-small pulse-muted tabular" aria-live="polite">{Math.round(Math.min(progress, 100))}%</p>
        </div>
      )}
    </Modal>
  );
}

/* ---------- Users ---------- */
function lastSeen(h) {
  if (h == null) return "Never";
  if (h < 1) return "Active now";
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}

function Users() {
  const [list, setList] = useState(seedMembers);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");
  const [sort, setSort] = useState({ key: "name", dir: 1 });
  const [invite, setInvite] = useState(false);
  const [removing, setRemoving] = useState(null);
  const toast = useToast();

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return list
      .filter((m) => (role === "all" || m.role === role) && (!t || m.name.toLowerCase().includes(t) || m.email.includes(t)))
      .sort((a, b) => {
        const k = sort.key;
        const av = k === "role" ? ROLES.indexOf(a.role) : k === "last" ? (a.last ?? 1e9) : a[k];
        const bv = k === "role" ? ROLES.indexOf(b.role) : k === "last" ? (b.last ?? 1e9) : b[k];
        return (av > bv ? 1 : av < bv ? -1 : 0) * sort.dir;
      });
  }, [list, q, role, sort]);

  const th = (key, label) => (
    <th scope="col" aria-sort={sort.key === key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
      <button className="pulse-sort" onClick={() => setSort((s) => ({ key, dir: s.key === key ? -s.dir : 1 }))}>
        {label}<Icon name={sort.key === key ? (sort.dir === 1 ? "chevronUp" : "chevronDown") : "chevronDown"} size={14} />
      </button>
    </th>
  );

  const changeRole = (m, r) => {
    setList((xs) => xs.map((x) => (x.id === m.id ? { ...x, role: r } : x)));
    toast(`${m.name.split(" ")[0]} is now ${r === "Admin" ? "an" : "a"} ${r}`);
  };

  return (
    <>
      <PageHead title="Users" sub={(() => { const a = list.filter((m) => m.status !== "pending").length, b = list.length - a; return `${a} member${a === 1 ? "" : "s"} · ${b} pending invite${b === 1 ? "" : "s"}`; })()}>
        <Button icon="plus" onClick={() => setInvite(true)}>Invite teammate</Button>
      </PageHead>
      <section className="pulse-card pulse-panel">
        <div className="pulse-usertools">
          <Input icon="search" label="Search members" placeholder="Name or email" value={q} onChange={(e) => setQ(e.target.value)} />
          <Select label="Role" value={role} onChange={(e) => setRole(e.target.value)} options={[{ value: "all", label: "All roles" }, ...ROLES.map((r) => ({ value: r, label: r }))]} />
        </div>
        <p className="sr-only" aria-live="polite">{rows.length} members shown</p>
        {rows.length === 0 ? (
          <EmptyState title="No members match" action={<Button variant="secondary" onClick={() => { setQ(""); setRole("all"); }}>Clear filters</Button>}>
            Try a different name, or invite them if they're not on the team yet.
          </EmptyState>
        ) : (
          <div className="pulse-tablewrap">
            <table className="pulse-table pulse-table--users">
              <caption className="sr-only">Workspace members. Column headers sort the table.</caption>
              <thead><tr>{th("name", "Member")}{th("role", "Role")}<th scope="col">Status</th>{th("last", "Last active")}<th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m.id}>
                    <td data-label="Member">
                      <div className="pulse-member"><Avatar name={m.name} size={34} color={m.status === "pending" ? "#94a3b8" : undefined} /><span><strong>{m.name}</strong><small>{m.email}</small></span></div>
                    </td>
                    <td data-label="Role">
                      {m.role === "Owner" ? <span className="pulse-owner"><Icon name="shield" size={14} />Owner</span> : (
                        <select className="pulse-inline-select" aria-label={`Role for ${m.name}`} value={m.role} onChange={(e) => changeRole(m, e.target.value)}>
                          {ROLES.slice(1).map((r) => <option key={r}>{r}</option>)}
                        </select>
                      )}
                    </td>
                    <td data-label="Status">
                      {m.status === "active" ? <Badge tone="success" dot>Active</Badge> : m.status === "pending" ? <Badge tone="warning" dot>Invite pending</Badge> : <Badge tone="danger" dot>Suspended</Badge>}
                    </td>
                    <td data-label="Last active" className="tabular">{m.status === "pending" ? "—" : lastSeen(m.last)}</td>
                    <td className="pulse-actions">
                      {m.role !== "Owner" && (
                        <IconButton icon="trash" size="sm" label={m.status === "pending" ? `Revoke invite for ${m.email}` : `Remove ${m.name}`} onClick={() => setRemoving(m)} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <InviteModal open={invite} onClose={() => setInvite(false)} existing={list}
        onInvite={(email, r) => { setList((xs) => [...xs, { id: "i" + Date.now(), name: email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), email, role: r, status: "pending", last: null }]); toast(`Invite sent to ${email}`); }} />

      <Modal open={!!removing} onClose={() => setRemoving(null)} title={removing?.status === "pending" ? "Revoke invite?" : `Remove ${removing?.name}?`}
        footer={<><Button variant="secondary" onClick={() => setRemoving(null)}>Cancel</Button><Button variant="danger" onClick={() => { setList((xs) => xs.filter((x) => x.id !== removing.id)); toast(removing.status === "pending" ? "Invite revoked" : `${removing.name} removed`); setRemoving(null); }}>{removing?.status === "pending" ? "Revoke invite" : "Remove member"}</Button></>}>
        <p className="pulse-muted">
          {removing?.status === "pending"
            ? `The invite link sent to ${removing?.email} will stop working.`
            : `${removing?.name} will lose access to Northwind immediately. Reports they created stay in the workspace and move to you.`}
        </p>
      </Modal>
    </>
  );
}

function InviteModal({ open, onClose, existing, onInvite }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Viewer");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) { setEmail(""); setRole("Viewer"); setErr(""); setBusy(false); } }, [open]);
  const submit = (e) => {
    e.preventDefault();
    const v = email.trim().toLowerCase();
    if (!v) return setErr("Enter an email address.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setErr("That doesn't look like an email address. Check for typos.");
    if (existing.some((m) => m.email === v)) return setErr(`${v} is already in this workspace.`);
    setErr(""); setBusy(true);
    setTimeout(() => { onInvite(v, role); onClose(); }, 700);
  };
  return (
    <Modal open={open} onClose={onClose} title="Invite a teammate"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form="invite-form" loading={busy}>Send invite</Button></>}>
      <form id="invite-form" className="pulse-form" onSubmit={submit} noValidate>
        <Input label="Work email" type="email" placeholder="name@northwind.io" value={email} onChange={(e) => setEmail(e.target.value)} error={err} hint="Try marcus@northwind.io to see the duplicate check." autoComplete="off" />
        <fieldset className="pulse-radio">
          <legend>Role</legend>
          {[["Admin", "Manage members, billing and all reports"], ["Editor", "Create and edit dashboards and reports"], ["Viewer", "View and export, no editing"]].map(([v, d]) => (
            <label key={v} data-checked={role === v}>
              <input type="radio" name="role" value={v} checked={role === v} onChange={() => setRole(v)} />
              <span><strong>{v}</strong><small>{d}</small></span>
            </label>
          ))}
        </fieldset>
      </form>
    </Modal>
  );
}

/* ---------- Settings ---------- */

const INITIAL = { name: "Northwind", tz: "America/New_York", week: "monday", digest: true, anomaly: true, retention: "13" };

function Settings() {
  const [saved, setSaved] = useState(INITIAL);
  const [form, setForm] = useState(INITIAL);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const toast = useToast();
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? (v.target.type === "checkbox" ? v.target.checked : v.target.value) : v }));
  const save = () => {
    if (!form.name.trim()) return setErr("Workspace name can't be empty.");
    setErr(""); setBusy(true);
    setTimeout(() => { setSaved(form); setBusy(false); toast("Settings saved"); }, 800);
  };
  return (
    <>
      <PageHead title="Settings" sub="Workspace preferences for everyone at Northwind" />
      <div className="pulse-settings">
        <section className="pulse-card pulse-panel">
          <h2>Workspace</h2>
          <div className="pulse-form pulse-form--2">
            <Input label="Workspace name" value={form.name} onChange={set("name")} error={err} />
            <Select label="Time zone" value={form.tz} onChange={set("tz")} hint="Charts and scheduled reports use this zone."
              options={[{ value: "America/New_York", label: "Eastern (New York)" }, { value: "America/Chicago", label: "Central (Chicago)" }, { value: "America/Los_Angeles", label: "Pacific (Los Angeles)" }, { value: "Europe/London", label: "London" }, { value: "Africa/Nairobi", label: "Nairobi" }]} />
            <Select label="Week starts on" value={form.week} onChange={set("week")} options={[{ value: "monday", label: "Monday" }, { value: "sunday", label: "Sunday" }]} />
          </div>
        </section>
        <section className="pulse-card pulse-panel">
          <h2>Notifications</h2>
          <div className="pulse-switches">
            <Switch label="Weekly email digest" description="A Monday summary of your key metrics." checked={form.digest} onChange={set("digest")} />
            <Switch label="Anomaly alerts" description="Email me when a KPI moves more than 20% day over day." checked={form.anomaly} onChange={set("anomaly")} />
          </div>
        </section>
        <section className="pulse-card pulse-panel">
          <h2>Data retention</h2>
          <p className="pulse-muted pulse-small">How long raw events are kept. Aggregated reports are kept indefinitely.</p>
          <Segmented label="Data retention" value={form.retention} onChange={set("retention")} options={[{ value: "6", label: "6 months" }, { value: "13", label: "13 months" }, { value: "25", label: "25 months" }]} />
          {form.retention === "6" && saved.retention !== "6" && <Alert tone="warning">Events older than 6 months will be permanently deleted at the next nightly run.</Alert>}
        </section>
        <section className="pulse-card pulse-panel pulse-danger">
          <h2>Danger zone</h2>
          <div className="pulse-row-between pulse-wrap">
            <div><strong>Delete workspace</strong><p className="pulse-muted pulse-small">Removes all dashboards, reports and event data. This can't be undone.</p></div>
            <Button variant="danger" onClick={() => toast("Disabled in this prototype", "danger")}>Delete workspace</Button>
          </div>
        </section>
      </div>
      <div className="pulse-savebar" data-show={dirty} aria-hidden={!dirty}>
        <span><Icon name="info" size={16} />You have unsaved changes</span>
        <div>
          <Button variant="ghost" onClick={() => { setForm(saved); setErr(""); }} tabIndex={dirty ? 0 : -1}>Discard</Button>
          <Button onClick={save} loading={busy} tabIndex={dirty ? 0 : -1}>Save changes</Button>
        </div>
      </div>
    </>
  );
}
