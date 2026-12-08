# Kova: Fintech · Mobile app

> **Self-initiated concept.** Kova is a fictional product designed for this portfolio. It was not commissioned by a client, and no user research or usability testing has been conducted yet.

Everyday banking that shows exactly where your money goes, at a glance.

**Live case study:** https://sidney004.github.io/uiux-design-portfolio/#/case/fintech · **Interactive prototype:** https://sidney004.github.io/uiux-design-portfolio/#/app/fintech

| Role | Platform | Typography | Palette |
|---|---|---|---|
| Sole designer, concept to coded prototype | iOS / Android (mobile-first) | DM Sans | `#0b1220` `#131c2e` `#c6f432` `#8fa8ff` `#4ade80` `#f87171` |

## 1. The problem
Young professionals juggle several banking apps but still can't answer two basic questions quickly: 'How much can I safely spend?' and 'Where did my money go this week?'. Sending money to friends often means a separate app, and the anxiety of sending to the wrong person.

## 2. Who it's for (provisional persona)
**Amara, 27**, Marketing coordinator, Charlotte NC

> "I check my balance five times a day because I don't trust that I know it."

**Needs**
- See spendable balance instantly
- Split costs with friends without friction
- Feel confident a payment went to the right person

**Frustrations**
- Cluttered dashboards full of offers
- Hidden fees and jargon
- No confirmation before money leaves

_This persona is based on desk research and assumptions, not interviews. Validating it would be the first research step._

## 3. Design goals
1. Balance and weekly spending visible in under 3 seconds
2. Send money in four taps or fewer to a recent contact
3. Make every irreversible action reviewable and reassuring

## 4. User flows
**Onboarding:** Welcome → Personal details → Create password → Account ready → Dashboard

**Send money:** Dashboard → Choose recipient → Enter amount → Review → Sent confirmation

**Check a transaction:** Dashboard → Activity → Search / filter → Transaction details → Download receipt

## 5. Wireframes
Low-fidelity wireframes for login, dashboard, amount, review are rendered on the live case study page.

## 6. High-fidelity screens (in the prototype)
- [Welcome](https://sidney004.github.io/uiux-design-portfolio/#/app/fintech/welcome)
- [Log in](https://sidney004.github.io/uiux-design-portfolio/#/app/fintech/login)
- [Registration](https://sidney004.github.io/uiux-design-portfolio/#/app/fintech/register)
- [Financial dashboard](https://sidney004.github.io/uiux-design-portfolio/#/app/fintech/home)
- [Transactions](https://sidney004.github.io/uiux-design-portfolio/#/app/fintech/activity)
- [Payments](https://sidney004.github.io/uiux-design-portfolio/#/app/fintech/pay)
- [Account settings](https://sidney004.github.io/uiux-design-portfolio/#/app/fintech/settings)

## 7. Key design decisions
### Balance card as the single focal point
A high-contrast lime card isolates the one number users check most. Everything else on the dashboard is deliberately quieter, so the hierarchy reads in one glance.

### Custom keypad with live validation
Amount entry uses a large keypad instead of the system keyboard. The amount turns red and explains the problem the moment it exceeds the balance or the $5,000 limit, before the user reaches Review.

### A dedicated Review step
Payments can't be undone, so the flow always shows recipient, handle, fee, arrival time and the balance after sending before the money moves.

### Dark theme designed, not inverted
Surfaces step up in lightness (#0b1220 → #131c2e → #1b2740) instead of relying on shadows, which disappear on dark backgrounds. Text colours were tuned to keep AA contrast on every surface.

## 8. States and edge cases covered
- Inline validation on log-in and registration
- Server error banner (password 'wrongpass')
- Loading skeletons on the dashboard and activity list
- Button loading states ('Logging in…', 'Sending securely…')
- Insufficient-funds and transfer-limit errors
- Empty search results with recovery action
- Success confirmations
- Hidden-balance privacy mode

## 9. Accessibility
- All text meets WCAG 2.2 AA contrast on dark surfaces (checked automatically)
- Errors linked to inputs with aria-describedby and announced with role=alert
- Chart has a text summary and every bar is keyboard-focusable
- Touch targets ≥ 44 × 44 px
- Status (pending / failed) shown with text, not only colour

## 10. How success would be measured (planned, not yet run)
- Time to read balance and weekly spending (target < 3 s in moderated tests)
- Taps to send to a recent contact (target ≤ 4)
- Payment-error rate and 'wrong recipient' support tickets
- System Usability Scale score from 5–8 task-based sessions

## 11. What I'd do next
- Card management and freeze-card flow
- Shared 'pots' for group expenses
- Usability test the keypad against the native keyboard
