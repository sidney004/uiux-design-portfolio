import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import { useRoute, Link } from "./lib/router.js";
import { ToastProvider } from "./ds/components.jsx";
import { Icon } from "./ds/icons.jsx";
import { projects, byId } from "./projects.js";
import Home from "./portfolio/Home.jsx";
import CaseStudy from "./portfolio/CaseStudy.jsx";
import DesignSystem from "./portfolio/DesignSystem.jsx";
import KovaApp from "./products/fintech/App.jsx";
import LoamApp from "./products/ecommerce/App.jsx";
import PulseApp from "./products/saas/App.jsx";
import HaloApp from "./products/healthcare/App.jsx";
import TandemApp from "./products/productivity/App.jsx";
import "./ds/tokens.css";
import "./ds/components.css";
import "./portfolio/portfolio.css";

const APPS = { fintech: KovaApp, ecommerce: LoamApp, saas: PulseApp, healthcare: HaloApp, productivity: TandemApp };

function useTheme(theme) {
  useEffect(() => {
    const root = document.documentElement;
    if (theme) root.dataset.theme = theme;
    else delete root.dataset.theme;
  }, [theme]);
}

function Prototype({ id }) {
  const p = byId[id];
  const App = APPS[id];
  useTheme(p ? p.theme : null);
  useEffect(() => { if (p) document.title = `${p.brand} prototype · Sidney Mwele Katua`; }, [p]);
  if (!p) return <NotFound />;
  const embedded = window.self !== window.top;
  return (
    <ToastProvider>
      {!embedded && <div className="proto-bar">
        <Link to={`/case/${id}`}><Icon name="arrowLeft" size={16} />Case study</Link>
        <span className="proto-bar__tag">{p.brand} · interactive prototype · self-initiated concept</span>
        <Link to="/">Portfolio</Link>
      </div>}
      <div className={`proto-root ${embedded ? "proto-root--embedded" : ""}`}>
        <App />
      </div>
    </ToastProvider>
  );
}

function NotFound() {
  return (
    <main className="pf-wrap" style={{ padding: "120px 24px", textAlign: "center" }}>
      <h1>Page not found</h1>
      <p style={{ margin: "12px 0 24px", color: "var(--c-text-2)" }}>That page doesn't exist.</p>
      <Link to="/" className="btn">Back to portfolio</Link>
    </main>
  );
}

function App() {
  const path = useRoute();
  const [, section, id] = path.split("/");
  const isProto = section === "app";
  useEffect(() => {
    if (!isProto) delete document.documentElement.dataset.theme;
  }, [isProto]);
  useEffect(() => {
    if (!isProto) document.title = section === "case" && byId[id] ? `${byId[id].brand} case study · Sidney Mwele Katua` : "Sidney Mwele Katua · UI/UX Design Portfolio";
  }, [path, isProto, section, id]);
  if (isProto) return <Prototype id={id} />;
  if (section === "case") return byId[id] ? <CaseStudy key={id} project={byId[id]} /> : <NotFound />;
  if (section === "system") return <DesignSystem />;
  if (!section) return <Home projects={projects} />;
  return <NotFound />;
}

createRoot(document.getElementById("root")).render(<App />);
