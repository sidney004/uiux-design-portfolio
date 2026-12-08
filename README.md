# UI/UX Design Portfolio · Sidney Mwele Katua

Five **self-initiated** product concepts, each with a full case study, a distinct visual identity and a working, responsive React prototype, all built on one shared design system.

**Live site:** https://sidney004.github.io/uiux-design-portfolio/

> **About these projects.** All five are original concept work created for this portfolio. The brands, people and data are fictional, none of the projects were commissioned by a client, and no usability testing with real participants has been carried out yet. Each case study lists the measures I would use to evaluate it.

![Portfolio home page](screenshots/portfolio-home.png)

## The projects

| | Product | What it is | Screens in the prototype |
|---|---|---|---|
| 01 | **[Kova](https://sidney004.github.io/uiux-design-portfolio/#/case/fintech)** | Fintech mobile banking app | Welcome, log in, 2-step registration, dashboard, transactions, send money, settings |
| 02 | **[Loam & Linen](https://sidney004.github.io/uiux-design-portfolio/#/case/ecommerce)** | E-commerce store for sustainable home goods | Home, product listing with filters, product details, cart, 3-step checkout, order tracking |
| 03 | **[Pulseboard](https://sidney004.github.io/uiux-design-portfolio/#/case/saas)** | SaaS product-analytics dashboard | Overview with charts, reports and export, user management, settings |
| 04 | **[Halo Health](https://sidney004.github.io/uiux-design-portfolio/#/case/healthcare)** | Healthcare patient app | Patient dashboard, booking wizard, doctor profile, medical records, notifications |
| 05 | **[Tandem](https://sidney004.github.io/uiux-design-portfolio/#/case/productivity)** | Team productivity workspace | Project dashboard, kanban board, calendar, collaboration inbox, user settings |

| Kova | Loam & Linen |
|---|---|
| ![Kova dashboard](screenshots/kova-dashboard.png) | ![Loam & Linen product page](screenshots/loam-product.png) |
| **Pulseboard** | **Halo Health** |
| ![Pulseboard overview](screenshots/pulseboard-overview.png) | ![Halo Health dashboard](screenshots/halo-dashboard.png) |
| **Tandem** | **Design system** |
| ![Tandem board](screenshots/tandem-board.png) | ![Design system page](screenshots/design-system.png) |

**Mobile layouts**

<p>
  <img src="screenshots/mobile-loam.png" width="190" alt="Loam & Linen on mobile">
  <img src="screenshots/mobile-pulseboard.png" width="190" alt="Pulseboard on mobile">
  <img src="screenshots/mobile-halo.png" width="190" alt="Halo Health booking on mobile">
  <img src="screenshots/mobile-tandem.png" width="190" alt="Tandem calendar on mobile">
</p>

## What each case study contains

Problem statement · provisional persona · design goals · user flows · low-fidelity wireframes · visual identity (type and palette) · the live high-fidelity prototype, embedded and switchable between desktop and mobile · key design decisions · states and edge cases · accessibility notes · planned success measures · next steps.

The same content is in [`case-studies/`](case-studies) as Markdown.

## Design system

Every product uses the same component library and scales. Components read only colour **roles** (`--c-primary`, `--c-text-2`, `--c-surface` and so on), so each brand is a small set of token values rather than a fork. See [`src/ds/tokens.css`](src/ds/tokens.css) and the [design-system page](https://sidney004.github.io/uiux-design-portfolio/#/system).

- **Scales:** 4-pt spacing grid, 1.25 type ratio, radii, motion and layer tokens
- **Six themes:** portfolio, Kova (dark), Loam & Linen, Pulseboard, Halo Health, Tandem (light and dark)
- **Components:** button, icon button, input (with password toggle), select, textarea, checkbox, switch, badge, avatar, tabs, segmented control, modal (focus trap), toast, skeleton, progress, empty state, alert
- **States:** hover, active, focus-visible, disabled, loading, error and empty states are designed for each component
- **Icons:** an original set of line icons on a 24-px grid
- **Contrast:** the design-system page calculates the WCAG contrast of 48 colour-role pairs live in the browser; all 48 pass AA

**Figma file:** an editable Figma version of the system lives in *Sidney Mwele Katua · UI/UX Portfolio Design System* (link available on request; replace this line with a public share link). It mirrors the code tokens exactly:

- **Variables:** a `Theme` collection with one mode per brand (Portfolio, Kova, Loam & Linen, Pulseboard, Halo Health, Tandem): 25 colour roles, 6 radii, and heading/body font and weight. A `Scale` collection holds the 4-pt spacing scale. Every variable has scopes and CSS code syntax (`var(--c-primary)` and so on).
- **36 text styles:** Display, H1, H2, Body, Small and Label for each brand.
- **Components:** Button (4 styles × 6 states), Input (default, focus, error, disabled), Badge (5 tones), Switch, a kanban Task card and 42 icon components. All are bound to variables, so switching a frame's mode re-themes them.
- **Pages:** Cover, Foundations (the same components shown in all six modes), Components, and one high-fidelity screen per product: Kova mobile dashboard, Loam & Linen product page, Pulseboard overview with the chart in its hover state, Halo Health patient dashboard, and the Tandem board mid-drag.

The coded prototypes remain the complete, interactive version; the Figma file covers the system and one key screen per product.

## Quality checks

`npm test` runs [`tests/e2e.py`](tests/e2e.py) (Playwright) against the production build. The latest run passed 19/19 checks:

- all 34 routes render with no JavaScript errors at 1440 px and 390 px
- no horizontal overflow on any route at either width
- every button, link and form control has an accessible name or label
- all 48 colour-role pairs meet WCAG AA (4.5:1)
- key flows work: form validation, add to cart, duplicate-invite rejection, unsaved-changes detection, end-to-end appointment booking, kanban moves, task validation, dark mode and in-page anchors

The suite checks rendering, layout, labelling, contrast and flows. It is not a substitute for testing with screen-reader users or usability testing.

## Process

Each concept went from problem framing and user flows through wireframes and a themed design system to a working React prototype. AI-assisted tools were used during design and development; the direction, review and final decisions are my own.

## Running locally

```bash
npm install
npm run dev      # http://localhost:8000
npm run build    # static site in ./dist
npm test         # needs Python 3, Playwright and Chrome (set CHROME=/path/to/chrome)
```

Stack: React 19 and esbuild. It's a static single-page app with a hash router, deployed to GitHub Pages by [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

```
src/
  ds/            tokens.css, components.css/.jsx, icons.jsx  (shared design system)
  products/      fintech, ecommerce, saas, healthcare, productivity  (one folder per prototype)
  portfolio/     Home, CaseStudy, DesignSystem, Wireframe
  projects.js    case-study content for all five projects
  profile.js     name, bio, skills and contact details (edit here)
```

## Contact

Sidney Mwele Katua · [GitHub](https://github.com/sidney004)

Licensed under the [MIT License](LICENSE).
