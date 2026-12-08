// Minimal hash router: works on static hosting (GitHub Pages) with no server config.
import { useEffect, useState, useCallback } from "react";

// Hashes that start with "/" are routes. Anything else (#main, #work) is an in-page
// anchor: we scroll to and focus that element, then restore the current route.
let lastRoute = "/";
const read = () => {
  const h = window.location.hash.replace(/^#/, "");
  if (!h || h.startsWith("/")) return (lastRoute = h || "/");
  return null;
};
const current = () => read() ?? lastRoute;

function jumpTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  if (!el.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

export function useRoute() {
  const [path, setPath] = useState(current());
  useEffect(() => {
    const onChange = () => {
      const r = read();
      if (r === null) {
        const id = decodeURIComponent(window.location.hash.slice(1));
        history.replaceState(null, "", "#" + lastRoute);
        jumpTo(id);
        return;
      }
      setPath(r);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return path;
}

export function navigate(to) {
  window.location.hash = to;
}

export function useSubRoute(base, initial) {
  // Returns [screen, go] for an app mounted at `base` (e.g. "/app/fintech").
  const path = useRoute();
  const rest = path.startsWith(base) ? path.slice(base.length).replace(/^\//, "") : "";
  const screen = rest || initial;
  const go = useCallback((s) => navigate(`${base}/${s}`), [base]);
  return [screen, go];
}

export function Link({ to, children, className, ...rest }) {
  return (
    <a href={`#${to}`} className={className} {...rest}>
      {children}
    </a>
  );
}
