// Shared, theme-agnostic component library. Every component reads only colour
// *role* tokens (see tokens.css), so it adopts each product's brand automatically.
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { Icon } from "./icons.jsx";

export function Button({ variant = "primary", size, block, loading, icon, iconRight, children, className = "", ...rest }) {
  const cls = ["btn", variant !== "primary" && `btn--${variant}`, size && `btn--${size}`, block && "btn--block", !children && "btn--icon", className]
    .filter(Boolean).join(" ");
  return (
    <button className={cls} aria-busy={loading || undefined} disabled={rest.disabled || loading} {...rest}>
      {loading ? <span className="spinner" aria-hidden="true" /> : icon && <Icon name={icon} size={size === "sm" ? 16 : 18} />}
      {children}
      {iconRight && !loading && <Icon name={iconRight} size={size === "sm" ? 16 : 18} />}
    </button>
  );
}

export function IconButton({ icon, label, size, variant = "ghost", className = "", ...rest }) {
  return (
    <button className={`btn btn--${variant} btn--icon ${size ? `btn--${size}` : ""} ${className}`} aria-label={label} title={label} {...rest}>
      <Icon name={icon} size={size === "sm" ? 16 : 20} />
    </button>
  );
}

export function Field({ label, hint, error, children, id, className = "" }) {
  return (
    <div className={`field ${className}`}>
      {label && <label className="field__label" htmlFor={id}>{label}</label>}
      {children}
      {error ? (
        <span className="field__error" id={`${id}-err`} role="alert"><Icon name="alert" size={14} />{error}</span>
      ) : hint ? (
        <span className="field__hint" id={`${id}-hint`}>{hint}</span>
      ) : null}
    </div>
  );
}

export function Input({ label, hint, error, icon, type = "text", className, disabled, ...rest }) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  return (
    <Field label={label} hint={hint} error={error} id={id} className={className}>
      <div className="control" data-invalid={!!error} data-disabled={!!disabled}>
        {icon && <Icon name={icon} size={18} />}
        <input
          id={id}
          type={isPw && show ? "text" : type}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
          disabled={disabled}
          {...rest}
        />
        {isPw && (
          <button type="button" className="control__btn" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>
            <Icon name={show ? "eyeOff" : "eye"} size={18} />
          </button>
        )}
      </div>
    </Field>
  );
}

export function Select({ label, hint, error, options, className, ...rest }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} id={id} className={className}>
      <div className="control" data-invalid={!!error}>
        <select id={id} aria-invalid={!!error} {...rest}>
          {options.map((o) => (typeof o === "string" ? <option key={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
        </select>
        <Icon name="chevronDown" size={16} />
      </div>
    </Field>
  );
}

export function Textarea({ label, hint, error, className, ...rest }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} id={id} className={className}>
      <div className="control" data-invalid={!!error} style={{ alignItems: "stretch" }}>
        <textarea id={id} aria-invalid={!!error} {...rest} />
      </div>
    </Field>
  );
}

export function Checkbox({ label, ...rest }) {
  return (
    <label className="check">
      <input type="checkbox" {...rest} />
      <span>{label}</span>
    </label>
  );
}

export function Switch({ label, description, ...rest }) {
  return (
    <label className="switch">
      <input type="checkbox" role="switch" {...rest} />
      <span className="switch__track" aria-hidden="true" />
      <span>
        <span style={{ display: "block", fontWeight: 500, color: "var(--c-text)" }}>{label}</span>
        {description && <span style={{ display: "block", fontSize: "var(--t-xs)", color: "var(--c-text-3)" }}>{description}</span>}
      </span>
    </label>
  );
}

export function Badge({ tone, dot, children }) {
  return <span className={`badge ${tone ? `badge--${tone}` : ""}`}>{dot && <span className="badge__dot" />}{children}</span>;
}

export function Avatar({ name, size = 36, color }) {
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.38, "--avatar-bg": color }} aria-hidden="true">
      {initials}
    </span>
  );
}

export function Tabs({ tabs, value, onChange, label }) {
  const refs = useRef([]);
  const onKey = (e, i) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    onChange(tabs[n].value ?? tabs[n]);
    refs.current[n]?.focus();
  };
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map((t, i) => {
        const v = t.value ?? t;
        return (
          <button key={v} ref={(el) => (refs.current[i] = el)} role="tab" className="tab" aria-selected={value === v}
            tabIndex={value === v ? 0 : -1} onClick={() => onChange(v)} onKeyDown={(e) => onKey(e, i)}>
            {t.label ?? t}
          </button>
        );
      })}
    </div>
  );
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((o) => {
        const v = o.value ?? o;
        return <button key={v} aria-pressed={value === v} onClick={() => onChange(v)}>{o.label ?? o}</button>;
      })}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    const node = ref.current;
    const focusables = () => node.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    focusables()[0]?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const f = [...focusables()];
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; prev?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={ref}>
        <div className="modal__head">
          <h2 id={titleId} style={{ fontSize: "var(--t-xl)" }}>{title}</h2>
          <IconButton icon="x" label="Close dialog" onClick={onClose} size="sm" />
        </div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__foot">{footer}</div>}
      </div>
    </div>
  );
}

const ToastCtx = createContext(() => {});
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, tone = "success") => {
    const id = Math.random().toString(36).slice(2);
    setItems((xs) => [...xs, { id, message, tone }]);
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`toast toast--${t.tone}`}>
            <Icon name={t.tone === "danger" ? "alert" : "check"} size={18} />
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

export function Skeleton({ w = "100%", h = 14, r, style }) {
  return <span className="skeleton" style={{ display: "block", width: w, height: h, borderRadius: r, ...style }} aria-hidden="true" />;
}

export function Progress({ value, label }) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="progress__bar" style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

export function EmptyState({ icon = "search", title, children, action }) {
  return (
    <div className="empty">
      <span className="empty__icon"><Icon name={icon} size={24} /></span>
      <h3 style={{ fontSize: "var(--t-lg)" }}>{title}</h3>
      {children && <p style={{ maxWidth: 360 }}>{children}</p>}
      {action}
    </div>
  );
}

export function Alert({ tone = "info", children }) {
  return (
    <div className={`alert alert--${tone}`} role={tone === "danger" ? "alert" : "status"}>
      <Icon name={tone === "danger" || tone === "warning" ? "alert" : tone === "success" ? "check" : "info"} size={18} />
      <div>{children}</div>
    </div>
  );
}

/** Simulates network latency so loading states are real, not decorative. */
export function useFakeLoad(ms = 700, deps = []) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return loading;
}

export const money = (n, cur = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: cur, minimumFractionDigits: 2 }).format(n);
