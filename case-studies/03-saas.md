# Pulseboard: SaaS · Analytics dashboard

> **Self-initiated concept.** Pulseboard is a fictional product designed for this portfolio. It was not commissioned by a client, and no user research or usability testing has been conducted yet.

Product analytics that answers 'what changed and why' in one screen.

**Live case study:** https://sidney004.github.io/uiux-design-portfolio/#/case/saas · **Interactive prototype:** https://sidney004.github.io/uiux-design-portfolio/#/app/saas

| Role | Platform | Typography | Palette |
|---|---|---|---|
| Sole designer, concept to coded prototype | Web app (desktop-first, responsive) | Fira Sans | `#4f46e5` `#257de0` `#f47230` `#00b894` `#f2a600` `#0f172a` |

## 1. The problem
Product managers at small SaaS companies drown in dashboards with dozens of charts but still can't tell quickly whether a metric moved meaningfully, or which segment drove it.

## 2. Who it's for (provisional persona)
**Priya, 31**, Product manager at a 40-person SaaS startup

> "I spend Monday mornings screenshotting charts into a doc for my exec update."

**Needs**
- See this week vs last week instantly
- Drill from a KPI to the segment behind it
- Share a clean report without screenshots

**Frustrations**
- Dual-axis charts that mislead
- Filters scattered across every widget
- No idea who has access to what

_This persona is based on desk research and assumptions, not interviews. Validating it would be the first research step._

## 3. Design goals
1. Every KPI shows its change and direction with context
2. One global filter row controls all charts
3. Reports and user management usable without training

## 4. User flows
**Weekly review:** Overview → Change date range → Spot a KPI change → Drill into segment → Export report

**Invite a teammate:** Users → Invite → Choose role → Pending invite → Active member

## 5. Wireframes
Low-fidelity wireframes for overview, reports, users, settings are rendered on the live case study page.

## 6. High-fidelity screens (in the prototype)
- [Overview dashboard](https://sidney004.github.io/uiux-design-portfolio/#/app/saas/overview)
- [Analytics reports](https://sidney004.github.io/uiux-design-portfolio/#/app/saas/reports)
- [User management](https://sidney004.github.io/uiux-design-portfolio/#/app/saas/users)
- [Settings](https://sidney004.github.io/uiux-design-portfolio/#/app/saas/settings)

## 7. Key design decisions
### KPI tiles with comparison built in
Each tile pairs the value with its change against the previous period and a sparkline. Colour encodes direction, and an arrow plus a signed number repeat it for colour-blind users.

### One axis per chart, always
Two measures of different scale go into small multiples, never a dual-axis chart. Categorical colours follow a fixed order, so a series keeps its colour when filters change.

### Global filter bar
Date range and segment filters live in one row above the content and apply everywhere, removing the 'which widget is filtered?' confusion.

### Dense but breathable
Fira Sans with tabular numerals keeps figures aligned in tables. An 8-px base rhythm with 24-px card padding keeps density readable.

## 8. States and edge cases covered
- Chart crosshair and tooltips on hover
- Date-range and segment filters that update every chart
- Loading skeletons when filters change
- Sortable, searchable user table with empty state
- Invite modal with validation and duplicate-email error
- Role change and remove-user confirmation
- Report export progress
- Settings save with dirty-state detection

## 9. Accessibility
- Charts include text summaries and a data-table toggle
- Direction shown by arrow and sign, not colour alone
- Table headers are buttons with aria-sort
- Keyboard-operable tabs and menus
- Chart palette validated for colour-vision deficiency

## 10. How success would be measured (planned, not yet run)
- Time to answer 'what changed this week and why?' in a task test
- Weekly active report exports (proxy for usefulness)
- Errors and time-on-task for inviting a teammate
- Qualitative trust in the numbers (post-task interview)

## 11. What I'd do next
- Annotations on charts for releases and incidents
- Scheduled email reports
- Saved views per teammate
