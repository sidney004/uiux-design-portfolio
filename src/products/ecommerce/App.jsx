import { useEffect, useMemo, useState } from "react";
import { useSubRoute } from "../../lib/router.js";
import { Icon } from "../../ds/icons.jsx";
import { Button, IconButton, Input, Select, Checkbox, Badge, Modal, useToast, Skeleton, EmptyState, Alert, Progress, money } from "../../ds/components.jsx";
import ProductArt from "./ProductArt.jsx";
import { products, categories, FREE_SHIPPING } from "./data.js";
import "./loam.css";

const BASE = "/app/ecommerce";
const byId = Object.fromEntries(products.map((p) => [p.id, p]));
const firstInStock = (p) => p.colors.find((c) => c.stock > 0) || p.colors[0];

export default function LoamApp() {
  const [screen, go] = useSubRoute(BASE, "home");
  const [cart, setCart] = useState([{ id: "p3", color: "Speckle", qty: 1 }]);
  const [order, setOrder] = useState(null);
  const [menu, setMenu] = useState(false);
  const toast = useToast();
  const [section, param] = screen.split("/");
  const count = cart.reduce((s, l) => s + l.qty, 0);

  const add = (id, color, qty = 1) => {
    setCart((c) => {
      const i = c.findIndex((l) => l.id === id && l.color === color);
      if (i >= 0) return c.map((l, j) => (j === i ? { ...l, qty: l.qty + qty } : l));
      return [...c, { id, color, qty }];
    });
    toast(`${byId[id].name} added to your cart`);
  };

  let view;
  if (section === "shop") view = <Shop go={go} add={add} />;
  else if (section === "product") view = <Product id={param} go={go} add={add} />;
  else if (section === "cart") view = <Cart cart={cart} setCart={setCart} go={go} />;
  else if (section === "checkout") view = <Checkout cart={cart} go={go} onPlaced={(o) => { setOrder(o); setCart([]); }} />;
  else if (section === "track") view = <Track order={order} go={go} />;
  else view = <Home go={go} add={add} />;

  const nav = [["shop", "Shop all"], ["shop", "Ceramics"], ["shop", "Textiles"], ["track", "Track order"]];
  return (
    <div className="loam">
      <a className="loam-skip" href="#loam-main">Skip to content</a>
      <p className="loam-announce">Free carbon-neutral shipping on orders over {money(FREE_SHIPPING).replace(".00", "")}</p>
      <header className="loam-header">
        <div className="loam-container loam-header__row">
          <button className="loam-menu-btn" aria-label="Open menu" onClick={() => setMenu(true)}><Icon name="menu" size={22} /></button>
          <button className="loam-logo" onClick={() => go("home")} aria-label="Loam & Linen home">Loam <em>&amp;</em> Linen</button>
          <nav className="loam-nav" aria-label="Main">
            {nav.map(([to, label]) => <button key={label} onClick={() => go(to)} aria-current={section === to && label === "Shop all" ? "page" : undefined}>{label}</button>)}
          </nav>
          <div className="loam-header__actions">
            <IconButton icon="search" label="Search" onClick={() => go("shop")} />
            <IconButton icon="heart" label="Wishlist" />
            <button className="loam-cart-btn" onClick={() => go("cart")} aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
              <Icon name="cart" size={22} />
              {count > 0 && <span className="loam-cart-btn__count" aria-hidden="true">{count}</span>}
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <div className="loam-drawer-backdrop" onClick={() => setMenu(false)}>
          <nav className="loam-drawer" aria-label="Mobile" onClick={(e) => e.stopPropagation()}>
            <div className="loam-row-between"><span className="loam-logo">Loam <em>&amp;</em> Linen</span><IconButton icon="x" label="Close menu" onClick={() => setMenu(false)} /></div>
            {nav.map(([to, label]) => <button key={label} onClick={() => { go(to); setMenu(false); }}>{label}<Icon name="chevronRight" size={18} /></button>)}
            <button onClick={() => { go("cart"); setMenu(false); }}>Cart ({count})<Icon name="chevronRight" size={18} /></button>
          </nav>
        </div>
      )}
      <main id="loam-main" key={screen}>{view}</main>
      <Footer go={go} />
    </div>
  );
}

/* ---------------- shared pieces ---------------- */
function Stars({ rating, reviews }) {
  return (
    <span className="loam-stars" aria-label={`Rated ${rating} out of 5 from ${reviews} reviews`}>
      {[1, 2, 3, 4, 5].map((i) => <Icon key={i} name="star" size={14} className={i <= Math.round(rating) ? "is-on" : ""} />)}
      <span>{rating} ({reviews})</span>
    </span>
  );
}

function ProductCard({ p, go, add }) {
  const c = firstInStock(p);
  return (
    <article className="loam-card">
      <div className="loam-card__mediawrap">
      <button className="loam-card__media" onClick={() => go(`product/${p.id}`)} aria-label={`View ${p.name}`}>
        <ProductArt type={p.art} color={c.hex} />
        {p.badge && <span className="loam-card__badge">{p.badge}</span>}
      </button>
      <button className="loam-card__quick btn btn--sm" onClick={() => add(p.id, c.name)} aria-label={`Quick add ${p.name} to cart`}><Icon name="plus" size={16} />Quick add</button>
      </div>
      <div className="loam-card__body">
        <p className="loam-card__meta">{p.material}</p>
        <h3><button onClick={() => go(`product/${p.id}`)}>{p.name}</button></h3>
        <div className="loam-row-between">
          <span className="loam-price tabular">{money(p.price)}</span>
          <span className="loam-swatches" aria-label={`${p.colors.length} colour${p.colors.length > 1 ? "s" : ""}`}>
            {p.colors.map((x) => <i key={x.name} style={{ background: x.hex }} title={x.name} />)}
          </span>
        </div>
      </div>
    </article>
  );
}

function Footer({ go }) {
  return (
    <footer className="loam-footer">
      <div className="loam-container loam-footer__grid">
        <div>
          <p className="loam-logo">Loam <em>&amp;</em> Linen</p>
          <p className="loam-muted">Honest goods for slower homes. A self-initiated design concept by Sidney Mwele Katua.</p>
        </div>
        {[["Shop", ["All products", "Ceramics", "Textiles", "Gift cards"]], ["Help", ["Shipping", "Returns", "Track order", "Contact"]], ["About", ["Our makers", "Materials", "Journal", "Careers"]]].map(([h, items]) => (
          <div key={h}><p className="loam-footer__h">{h}</p><ul>{items.map((i) => <li key={i}><button onClick={() => go(i === "Track order" ? "track" : "shop")}>{i}</button></li>)}</ul></div>
        ))}
      </div>
    </footer>
  );
}

/* ---------------- home ---------------- */
function Home({ go, add }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");
  const subscribe = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setState("error");
    setState("loading");
    setTimeout(() => setState("done"), 800);
  };
  return (
    <>
      <section className="loam-hero">
        <div className="loam-container loam-hero__grid">
          <div className="loam-hero__copy">
            <p className="loam-eyebrow">Winter collection · Small-batch</p>
            <h1>Made slowly,<br />made to last.</h1>
            <p className="loam-lead">Home goods from independent makers, with every material, origin and maker named on the label.</p>
            <div className="loam-hero__cta">
              <Button size="lg" onClick={() => go("shop")} iconRight="arrowRight">Shop the collection</Button>
              <Button size="lg" variant="ghost" onClick={() => go("product/p2")}>Meet the linen</Button>
            </div>
          </div>
          <div className="loam-hero__art" aria-hidden="true">
            <div className="loam-hero__tile loam-hero__tile--a"><ProductArt type="vase" color="#7d8b6a" bg="#e3dccf" /></div>
            <div className="loam-hero__tile loam-hero__tile--b"><ProductArt type="throw" color="#a5532e" bg="#efe8df" /></div>
            <div className="loam-hero__tile loam-hero__tile--c"><ProductArt type="candle" color="#e2b55c" bg="#e9e0d2" /></div>
          </div>
        </div>
      </section>

      <section className="loam-container loam-section">
        <div className="loam-row-between loam-section__head">
          <h2>Shop by category</h2>
          <button className="loam-textlink" onClick={() => go("shop")}>View all<Icon name="arrowRight" size={16} /></button>
        </div>
        <div className="loam-cats">
          {[["Ceramics", "vase", "#d9c2a3"], ["Textiles", "cushion", "#3d4a6b"], ["Kitchen", "board", "#c9a26b"], ["Lighting", "lamp", "#d6bf95"]].map(([c, art, col]) => (
            <button key={c} className="loam-cat" onClick={() => go("shop")}>
              <span className="loam-cat__art"><ProductArt type={art} color={col} bg="#e9e1d6" /></span>
              <span className="loam-cat__label">{c}<Icon name="arrowUpRight" size={16} /></span>
            </button>
          ))}
        </div>
      </section>

      <section className="loam-values">
        <div className="loam-container loam-values__grid">
          {[["mapPin", "Every origin named", "We list the town, workshop and maker behind each product."], ["layers", "Materials you can check", "Certifications and full material breakdowns on every page."], ["truck", "Carbon-neutral delivery", "Plastic-free packaging and offset shipping on every order."]].map(([i, h, t]) => (
            <div key={h} className="loam-value"><Icon name={i} size={24} /><h3>{h}</h3><p>{t}</p></div>
          ))}
        </div>
      </section>

      <section className="loam-container loam-section">
        <div className="loam-row-between loam-section__head">
          <h2>New this season</h2>
          <button className="loam-textlink" onClick={() => go("shop")}>Shop new<Icon name="arrowRight" size={16} /></button>
        </div>
        <div className="loam-grid">{products.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} go={go} add={add} />)}</div>
      </section>

      <section className="loam-container loam-section">
        <div className="loam-newsletter">
          <div>
            <h2>Letters from the workshop</h2>
            <p className="loam-muted">One email a month: new makers, care guides and early access. No spam, unsubscribe anytime.</p>
          </div>
          {state === "done" ? (
            <Alert tone="success">Thanks! Check your inbox to confirm your subscription.</Alert>
          ) : (
            <form className="loam-newsletter__form" onSubmit={subscribe} noValidate>
              <Input label="Email address" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setState("idle"); }}
                error={state === "error" ? "Enter a valid email, like name@example.com" : ""} placeholder="you@example.com" />
              <Button type="submit" loading={state === "loading"}>Subscribe</Button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}

/* ---------------- product listing ---------------- */
const PRICE = [["all", "Any price"], ["u50", "Under $50"], ["50-100", "$50–$100"], ["o100", "Over $100"]];
function Shop({ go, add }) {
  const [cats, setCats] = useState([]);
  const [price, setPrice] = useState("all");
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => { setLoading(true); const t = setTimeout(() => setLoading(false), 450); return () => clearTimeout(t); }, [cats, price, inStock, sort]);
  const list = useMemo(() => {
    let l = products.filter((p) =>
      (!cats.length || cats.includes(p.cat)) &&
      (price === "all" || (price === "u50" && p.price < 50) || (price === "50-100" && p.price >= 50 && p.price <= 100) || (price === "o100" && p.price > 100)) &&
      (!inStock || p.colors.some((c) => c.stock > 0)));
    if (sort === "low") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "rated") l = [...l].sort((a, b) => b.rating - a.rating);
    return l;
  }, [cats, price, inStock, sort]);
  const toggle = (c) => setCats((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x, c]));
  const clear = () => { setCats([]); setPrice("all"); setInStock(false); };
  const active = cats.length + (price !== "all") + inStock;

  const filters = (
    <div className="loam-filters">
      <fieldset><legend>Category</legend>
        {categories.map((c) => <Checkbox key={c} label={`${c} (${products.filter((p) => p.cat === c).length})`} checked={cats.includes(c)} onChange={() => toggle(c)} />)}
      </fieldset>
      <fieldset><legend>Price</legend>
        {PRICE.map(([v, l]) => (
          <label key={v} className="check"><input type="radio" name="price" checked={price === v} onChange={() => setPrice(v)} /><span>{l}</span></label>
        ))}
      </fieldset>
      <fieldset><legend>Availability</legend><Checkbox label="In stock only" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /></fieldset>
      {active > 0 && <Button variant="ghost" size="sm" onClick={clear}>Clear all filters</Button>}
    </div>
  );

  return (
    <div className="loam-container loam-shop">
      <nav className="loam-crumbs" aria-label="Breadcrumb"><button onClick={() => go("home")}>Home</button><span>/</span><span aria-current="page">Shop all</span></nav>
      <div className="loam-shop__head">
        <div><h1>Shop all</h1><p className="loam-muted" aria-live="polite">{list.length} product{list.length === 1 ? "" : "s"}</p></div>
        <div className="loam-shop__tools">
          <Button variant="secondary" className="loam-filter-btn" icon="filter" onClick={() => setFiltersOpen(true)}>Filters{active ? ` (${active})` : ""}</Button>
          <Select label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}
            options={[{ value: "featured", label: "Featured" }, { value: "low", label: "Price: low to high" }, { value: "high", label: "Price: high to low" }, { value: "rated", label: "Top rated" }]} />
        </div>
      </div>
      <div className="loam-shop__layout">
        <aside className="loam-shop__side" aria-label="Filters">{filters}</aside>
        <div>
          {loading ? (
            <div className="loam-grid loam-grid--3">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i}><Skeleton h={260} r={4} /><Skeleton w="40%" h={10} style={{ marginTop: 14 }} /><Skeleton w="70%" style={{ marginTop: 8 }} /></div>)}</div>
          ) : list.length ? (
            <div className="loam-grid loam-grid--3">{list.map((p) => <ProductCard key={p.id} p={p} go={go} add={add} />)}</div>
          ) : (
            <EmptyState icon="filter" title="Nothing matches those filters" action={<Button variant="secondary" onClick={clear}>Clear filters</Button>}>
              Try a different price range or category.
            </EmptyState>
          )}
        </div>
      </div>
      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters" footer={<Button block onClick={() => setFiltersOpen(false)}>Show {list.length} results</Button>}>
        {filters}
      </Modal>
    </div>
  );
}

/* ---------------- product details ---------------- */
function Product({ id, go, add }) {
  const p = byId[id] || products[0];
  const [color, setColor] = useState(firstInStock(p).name);
  const [view, setView] = useState(0);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState("desc");
  const c = p.colors.find((x) => x.name === color);
  const bgs = ["#ece4d9", "#e3dccf", "#efe8df"];
  const doAdd = () => { setAdding(true); setTimeout(() => { setAdding(false); add(p.id, color, qty); }, 600); };
  return (
    <div className="loam-container loam-pdp">
      <nav className="loam-crumbs" aria-label="Breadcrumb"><button onClick={() => go("home")}>Home</button><span>/</span><button onClick={() => go("shop")}>{p.cat}</button><span>/</span><span aria-current="page">{p.name}</span></nav>
      <div className="loam-pdp__grid">
        <div className="loam-gallery">
          <div className="loam-gallery__main"><ProductArt type={p.art} color={c.hex} bg={bgs[view]} label={`${p.name} in ${color}`} /></div>
          <div className="loam-gallery__thumbs" role="group" aria-label="Product images">
            {bgs.map((bg, i) => (
              <button key={bg} aria-pressed={view === i} aria-label={`Image ${i + 1}`} onClick={() => setView(i)}><ProductArt type={p.art} color={c.hex} bg={bg} /></button>
            ))}
          </div>
        </div>
        <div className="loam-pdp__info">
          {p.badge && <Badge tone={p.badge === "Low stock" ? "warning" : "primary"}>{p.badge}</Badge>}
          <h1>{p.name}</h1>
          <Stars rating={p.rating} reviews={p.reviews} />
          <p className="loam-pdp__price tabular">{money(p.price)}</p>
          <dl className="loam-madeof">
            <div><dt><Icon name="layers" size={16} />Made of</dt><dd>{p.material}</dd></div>
            <div><dt><Icon name="mapPin" size={16} />Made in</dt><dd>{p.origin}</dd></div>
            <div><dt><Icon name="shield" size={16} />Certified</dt><dd>{p.cert}</dd></div>
          </dl>
          <fieldset className="loam-variant">
            <legend>Colour: <strong>{color}</strong>{c.stock > 0 && c.stock <= 4 && <span className="loam-low"> · Only {c.stock} left</span>}</legend>
            <div className="loam-variant__opts">
              {p.colors.map((x) => (
                <label key={x.name} className="loam-swatch" data-disabled={x.stock === 0} title={x.stock === 0 ? `${x.name}: sold out` : x.name}>
                  <input type="radio" name="color" value={x.name} checked={color === x.name} disabled={x.stock === 0} onChange={() => { setColor(x.name); setQty(1); }} />
                  <span style={{ background: x.hex }} /><em>{x.name}{x.stock === 0 ? " (sold out)" : ""}</em>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="loam-buy">
            <div className="loam-qty" role="group" aria-label="Quantity">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity"><Icon name="minus" size={16} /></button>
              <span aria-live="polite" className="tabular">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(c.stock, q + 1))} disabled={qty >= c.stock} aria-label="Increase quantity"><Icon name="plus" size={16} /></button>
            </div>
            <Button size="lg" block onClick={doAdd} loading={adding} disabled={c.stock === 0}>{c.stock === 0 ? "Sold out" : adding ? "Adding…" : `Add to cart · ${money(p.price * qty)}`}</Button>
            <IconButton icon="heart" variant="secondary" label={saved ? "Remove from wishlist" : "Save to wishlist"} aria-pressed={saved} onClick={() => setSaved(!saved)} className={saved ? "is-saved" : ""} />
          </div>
          <p className="loam-delivery"><Icon name="truck" size={18} /><span>Order today and it arrives <strong>Fri, Dec 12 – Tue, Dec 16</strong>. Free returns within 30 days.</span></p>
          <div className="loam-accordion">
            {[["desc", "Description", p.desc], ["care", "Care", p.care], ["ship", "Shipping & returns", `Free carbon-neutral shipping over ${money(FREE_SHIPPING)}, otherwise $8. Returns are free within 30 days of delivery.`]].map(([k, h, body]) => (
              <div key={k}>
                <h3><button aria-expanded={open === k} onClick={() => setOpen(open === k ? "" : k)}>{h}<Icon name="chevronDown" size={18} /></button></h3>
                {open === k && <p>{body}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
      <section className="loam-section">
        <h2 className="loam-section__head">You may also like</h2>
        <div className="loam-grid">{products.filter((x) => x.id !== p.id).slice(0, 4).map((x) => <ProductCard key={x.id} p={x} go={go} add={add} />)}</div>
      </section>
    </div>
  );
}

/* ---------------- cart ---------------- */
function totals(cart, method = "standard") {
  const subtotal = cart.reduce((s, l) => s + byId[l.id].price * l.qty, 0);
  const shipping = method === "express" ? 18 : subtotal >= FREE_SHIPPING || subtotal === 0 ? 0 : 8;
  const tax = +(subtotal * 0.0725).toFixed(2);
  return { subtotal, shipping, tax, total: subtotal + shipping + tax };
}

function Summary({ cart, method, children }) {
  const t = totals(cart, method);
  return (
    <aside className="loam-summary" aria-label="Order summary">
      <h2>Order summary</h2>
      <ul className="loam-summary__items">
        {cart.map((l) => { const p = byId[l.id]; const c = p.colors.find((x) => x.name === l.color); return (
          <li key={l.id + l.color}><span className="loam-thumb"><ProductArt type={p.art} color={c.hex} /><i>{l.qty}</i></span><span><strong>{p.name}</strong><small>{l.color}</small></span><span className="tabular">{money(p.price * l.qty)}</span></li>
        ); })}
      </ul>
      <dl className="loam-summary__rows" aria-live="polite">
        <div><dt>Subtotal</dt><dd className="tabular">{money(t.subtotal)}</dd></div>
        <div><dt>Shipping</dt><dd className="tabular">{t.shipping === 0 ? "Free" : money(t.shipping)}</dd></div>
        <div><dt>Estimated tax</dt><dd className="tabular">{money(t.tax)}</dd></div>
        <div className="loam-summary__total"><dt>Total</dt><dd className="tabular">{money(t.total)}</dd></div>
      </dl>
      {children}
    </aside>
  );
}

function Cart({ cart, setCart, go }) {
  const setQty = (i, q) => setCart((c) => c.map((l, j) => (j === i ? { ...l, qty: q } : l)));
  const remove = (i) => setCart((c) => c.filter((_, j) => j !== i));
  const t = totals(cart);
  if (!cart.length)
    return (
      <div className="loam-container loam-section">
        <EmptyState icon="cart" title="Your cart is empty" action={<Button onClick={() => go("shop")}>Start shopping</Button>}>Pieces you add will wait here for you.</EmptyState>
      </div>
    );
  const toFree = FREE_SHIPPING - t.subtotal;
  return (
    <div className="loam-container loam-cartpage">
      <h1>Your cart</h1>
      <div className="loam-checkout__grid">
        <div>
          <div className="loam-freeship">
            {toFree > 0 ? <p>You're <strong>{money(toFree)}</strong> away from free shipping.</p> : <p><Icon name="check" size={16} /> You've unlocked <strong>free shipping</strong>.</p>}
            <Progress value={(t.subtotal / FREE_SHIPPING) * 100} label="Progress to free shipping" />
          </div>
          <ul className="loam-lines">
            {cart.map((l, i) => { const p = byId[l.id]; const c = p.colors.find((x) => x.name === l.color); return (
              <li key={l.id + l.color} className="loam-line">
                <button className="loam-line__img" onClick={() => go(`product/${p.id}`)} aria-label={`View ${p.name}`}><ProductArt type={p.art} color={c.hex} /></button>
                <div className="loam-line__info">
                  <h3>{p.name}</h3><p className="loam-muted">{l.color} · {p.material}</p>
                  <div className="loam-row-between">
                    <div className="loam-qty loam-qty--sm" role="group" aria-label={`Quantity for ${p.name}`}>
                      <button onClick={() => (l.qty > 1 ? setQty(i, l.qty - 1) : remove(i))} aria-label="Decrease quantity"><Icon name={l.qty > 1 ? "minus" : "trash"} size={14} /></button>
                      <span className="tabular">{l.qty}</span>
                      <button onClick={() => setQty(i, Math.min(c.stock, l.qty + 1))} disabled={l.qty >= c.stock} aria-label="Increase quantity"><Icon name="plus" size={14} /></button>
                    </div>
                    <button className="loam-textlink" onClick={() => remove(i)}>Remove</button>
                  </div>
                </div>
                <p className="loam-line__price tabular">{money(p.price * l.qty)}</p>
              </li>
            ); })}
          </ul>
        </div>
        <Summary cart={cart}>
          <Button size="lg" block onClick={() => go("checkout")} icon="lock">Checkout securely</Button>
          <p className="loam-muted loam-small loam-center">Guest checkout available. No account needed.</p>
        </Summary>
      </div>
    </div>
  );
}

/* ---------------- checkout ---------------- */
const fmtCard = (v) => v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
function Checkout({ cart, go, onPlaced }) {
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState("standard");
  const [f, setF] = useState({ email: "", first: "", last: "", address: "", city: "", state: "NC", zip: "", card: "", exp: "", cvc: "", name: "" });
  const [touched, setTouched] = useState({});
  const [placing, setPlacing] = useState(false);
  const [declined, setDeclined] = useState(false);
  const [placed, setPlaced] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: k === "card" ? fmtCard(e.target.value) : e.target.value });
  const e1 = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email) ? "" : "Enter a valid email so we can send your receipt",
    first: f.first.trim() ? "" : "Enter your first name", last: f.last.trim() ? "" : "Enter your last name",
    address: f.address.trim().length > 4 ? "" : "Enter your street address", city: f.city.trim() ? "" : "Enter your city",
    zip: /^\d{5}$/.test(f.zip) ? "" : "ZIP codes have 5 digits",
  };
  const [mm, yy] = f.exp.split("/");
  const e3 = {
    card: f.card.replace(/\s/g, "").length === 16 ? "" : "Card numbers have 16 digits",
    exp: /^(0[1-9]|1[0-2])\/\d{2}$/.test(f.exp) && +yy >= 26 ? "" : "Use MM/YY with a future date",
    cvc: /^\d{3,4}$/.test(f.cvc) ? "" : "3 or 4 digits on the back",
    name: f.name.trim() ? "" : "Enter the name on the card",
  };
  const err = (step === 1 ? e1 : e3);
  const showErr = (k) => (touched[step] ? err[k] : "");
  const next = (ev) => {
    ev.preventDefault();
    setTouched({ ...touched, [step]: true });
    if (step === 2) return setStep(3);
    if (Object.values(err).some(Boolean)) return;
    if (step === 1) return setStep(2);
    setDeclined(false);
    setPlacing(true);
    setTimeout(() => {
      setPlacing(false);
      if (f.card.replace(/\s/g, "").endsWith("0002")) return setDeclined(true);
      const o = { number: "LL-20481", email: f.email, name: `${f.first} ${f.last}`, address: `${f.address}, ${f.city}, ${f.state} ${f.zip}`, items: cart, method, totals: totals(cart, method) };
      setPlaced(o); onPlaced(o);
    }, 1400);
  };
  if (placed)
    return (
      <div className="loam-container loam-confirm">
        <span className="loam-confirm__icon"><Icon name="check" size={32} strokeWidth={2.4} /></span>
        <p className="loam-eyebrow">Order {placed.number}</p>
        <h1>Thank you, {f.first}.</h1>
        <p className="loam-lead">Your order is confirmed. A receipt is on its way to {placed.email}. We'll email you again when it ships.</p>
        <div className="loam-confirm__actions"><Button size="lg" onClick={() => go("track")} icon="package">Track your order</Button><Button size="lg" variant="ghost" onClick={() => go("shop")}>Continue shopping</Button></div>
      </div>
    );
  if (!cart.length) return <div className="loam-container loam-section"><EmptyState icon="cart" title="Your cart is empty" action={<Button onClick={() => go("shop")}>Browse products</Button>}>Add something before checking out.</EmptyState></div>;
  const steps = ["Delivery", "Shipping", "Payment"];
  return (
    <div className="loam-container loam-checkout">
      <ol className="loam-steps" aria-label="Checkout progress">
        {steps.map((s, i) => <li key={s} data-state={i + 1 < step ? "done" : i + 1 === step ? "current" : "todo"} aria-current={i + 1 === step ? "step" : undefined}><span>{i + 1 < step ? <Icon name="check" size={14} /> : i + 1}</span>{s}</li>)}
      </ol>
      <div className="loam-checkout__grid">
        <form onSubmit={next} noValidate className="loam-form">
          {step === 1 && (<>
            <h1>Contact & delivery</h1>
            <Input label="Email" type="email" autoComplete="email" value={f.email} onChange={set("email")} error={showErr("email")} hint="For your receipt and delivery updates" />
            <div className="loam-form__row"><Input label="First name" autoComplete="given-name" value={f.first} onChange={set("first")} error={showErr("first")} /><Input label="Last name" autoComplete="family-name" value={f.last} onChange={set("last")} error={showErr("last")} /></div>
            <Input label="Street address" autoComplete="street-address" value={f.address} onChange={set("address")} error={showErr("address")} />
            <div className="loam-form__row loam-form__row--3">
              <Input label="City" autoComplete="address-level2" value={f.city} onChange={set("city")} error={showErr("city")} />
              <Select label="State" value={f.state} onChange={set("state")} options={["NC", "SC", "VA", "GA", "TN", "NY", "CA"]} />
              <Input label="ZIP" inputMode="numeric" autoComplete="postal-code" value={f.zip} onChange={set("zip")} error={showErr("zip")} />
            </div>
          </>)}
          {step === 2 && (<>
            <h1>Shipping method</h1>
            <fieldset className="loam-ship">
              <legend className="sr-only">Choose a shipping method</legend>
              {[["standard", "Standard · carbon-neutral", "Fri, Dec 12 – Tue, Dec 16", totals(cart).subtotal >= FREE_SHIPPING ? "Free" : "$8.00"], ["express", "Express", "Wed, Dec 10 – Thu, Dec 11", "$18.00"]].map(([v, l, d, pr]) => (
                <label key={v} className="loam-ship__opt" data-checked={method === v}>
                  <input type="radio" name="ship" checked={method === v} onChange={() => setMethod(v)} />
                  <span><strong>{l}</strong><small>{d}</small></span><span className="tabular">{pr}</span>
                </label>
              ))}
            </fieldset>
          </>)}
          {step === 3 && (<>
            <h1>Payment</h1>
            {declined && <Alert tone="danger"><strong>Your card was declined.</strong> Nothing was charged. Check the details or try another card. (Demo: card numbers ending 0002 are declined.)</Alert>}
            <Input label="Card number" inputMode="numeric" autoComplete="cc-number" icon="card" value={f.card} onChange={set("card")} error={showErr("card")} placeholder="1234 5678 9012 3456" />
            <div className="loam-form__row"><Input label="Expiry (MM/YY)" autoComplete="cc-exp" value={f.exp} onChange={set("exp")} error={showErr("exp")} placeholder="08/29" /><Input label="Security code" inputMode="numeric" autoComplete="cc-csc" value={f.cvc} onChange={set("cvc")} error={showErr("cvc")} placeholder="123" /></div>
            <Input label="Name on card" autoComplete="cc-name" value={f.name} onChange={set("name")} error={showErr("name")} />
            <p className="loam-muted loam-small"><Icon name="lock" size={14} /> Payments are encrypted. This is a prototype, so never enter a real card.</p>
          </>)}
          <div className="loam-form__nav">
            {step > 1 ? <Button type="button" variant="ghost" icon="arrowLeft" onClick={() => setStep(step - 1)}>Back</Button> : <Button type="button" variant="ghost" icon="arrowLeft" onClick={() => go("cart")}>Return to cart</Button>}
            <Button type="submit" size="lg" loading={placing}>{step === 3 ? (placing ? "Placing order…" : `Pay ${money(totals(cart, method).total)}`) : "Continue"}</Button>
          </div>
        </form>
        <Summary cart={cart} method={method} />
      </div>
    </div>
  );
}

/* ---------------- order tracking ---------------- */
function Track({ order, go }) {
  const o = order || { number: "LL-20377", name: "Daniel Brooks", address: "212 Elm St, Charlotte, NC 28202", items: [{ id: "p2", color: "Oat", qty: 1 }, { id: "p6", color: "Honey", qty: 1 }], method: "standard" };
  const stage = order ? 1 : 3;
  const steps = [["Order placed", "Dec 8, 3:42 PM"], ["Packed by maker", order ? "Expected Dec 9" : "Dec 9, 11:05 AM"], ["Shipped", order ? "Expected Dec 10" : "Dec 10, 8:30 AM · USPS 9400 1000 0000 0000"], ["Out for delivery", order ? "Expected Dec 12" : "Today, 7:12 AM"], ["Delivered", "Estimated Dec 12–16"]];
  return (
    <div className="loam-container loam-track">
      <p className="loam-eyebrow">Order {o.number}</p>
      <h1>{stage >= 3 ? "Arriving today" : "We're preparing your order"}</h1>
      <p className="loam-lead">{stage >= 3 ? "Your parcel is out for delivery and should arrive by 8 PM." : "Your makers have been notified and are packing your pieces by hand."}</p>
      <div className="loam-track__grid">
        <ol className="loam-timeline">
          {steps.map(([h, d], i) => (
            <li key={h} data-state={i < stage ? "done" : i === stage ? "current" : "todo"}>
              <span className="loam-timeline__dot">{i < stage ? <Icon name="check" size={14} /> : null}</span>
              <div><strong>{h}</strong><small>{d}</small></div>
            </li>
          ))}
        </ol>
        <div className="loam-track__side">
          <div className="loam-card-plain"><h2>Delivering to</h2><p>{o.name}<br />{o.address}</p></div>
          <div className="loam-card-plain">
            <h2>Items</h2>
            <ul className="loam-summary__items">
              {o.items.map((l) => { const p = byId[l.id]; const c = p.colors.find((x) => x.name === l.color); return <li key={l.id}><span className="loam-thumb"><ProductArt type={p.art} color={c.hex} /><i>{l.qty}</i></span><span><strong>{p.name}</strong><small>{l.color}</small></span></li>; })}
            </ul>
          </div>
          <Button variant="secondary" block onClick={() => go("shop")}>Need help with this order?</Button>
        </div>
      </div>
    </div>
  );
}
