# Halo Health: Healthcare · Patient app

> **Self-initiated concept.** Halo Health is a fictional product designed for this portfolio. It was not commissioned by a client, and no user research or usability testing has been conducted yet.

A calm, trustworthy home for appointments, records and care reminders.

**Live case study:** https://sidney004.github.io/uiux-design-portfolio/#/case/healthcare · **Interactive prototype:** https://sidney004.github.io/uiux-design-portfolio/#/app/healthcare

| Role | Platform | Typography | Palette |
|---|---|---|---|
| Sole designer, concept to coded prototype | Responsive web / mobile | Poppins + Open Sans | `#0f766e` `#12302f` `#e8f2f1` `#c2412f` `#15803d` `#a34a00` |

## 1. The problem
Patients managing ongoing care (for themselves or a parent) bounce between phone calls, paper results and portal logins. Booking is slow, results are written in jargon, and reminders arrive too late to be useful.

## 2. Who it's for (provisional persona)
**Grace, 45**, Teacher managing her own and her mother's care

> "I need to book Mum's follow-up in two minutes between classes, not on hold for twenty."

**Needs**
- Book with the right doctor quickly
- Understand test results in plain language
- Reminders she can act on

**Frustrations**
- Tiny text and low-contrast portals
- Medical jargon with no explanation
- Notifications with no next step

_This persona is based on desk research and assumptions, not interviews. Validating it would be the first research step._

## 3. Design goals
1. Book an appointment in under two minutes
2. Explain every record in plain language alongside the clinical value
3. Make every notification actionable

## 4. User flows
**Book an appointment:** Dashboard → Choose specialty → Doctor profile → Pick a time → Confirm → Booked

**Review a result:** Notification → Medical records → Result detail → Message doctor

## 5. Wireframes
Low-fidelity wireframes for dashboard, booking, doctor, records are rendered on the live case study page.

## 6. High-fidelity screens (in the prototype)
- [Patient dashboard](https://sidney004.github.io/uiux-design-portfolio/#/app/healthcare/dashboard)
- [Appointment booking](https://sidney004.github.io/uiux-design-portfolio/#/app/healthcare/book)
- [Doctor profile](https://sidney004.github.io/uiux-design-portfolio/#/app/healthcare/doctors/d1)
- [Medical records](https://sidney004.github.io/uiux-design-portfolio/#/app/healthcare/records)
- [Notifications](https://sidney004.github.io/uiux-design-portfolio/#/app/healthcare/notifications)

## 7. Key design decisions
### Large type and generous spacing
A 17-px body size, 1.6 line height and high-contrast teal on white serve older users and anyone reading in a stressful moment.

### Plain-language results
Each result shows the clinical value with its reference range, a status in words ('Within range') and a one-sentence explanation. Status is never shown by colour alone.

### Booking as a guided wizard
Specialty, doctor, then time, with a persistent summary. Unavailable slots stay visible but disabled, so users understand availability instead of seeing gaps.

### Actionable notifications
Every notification carries a primary action (confirm, view result, refill), so a reminder becomes a single tap.

## 8. States and edge cases covered
- Disabled and selected time slots
- Booking confirmation and reschedule
- Records filter, search and empty state
- Abnormal-result highlighting with text labels
- Unread / read notification states
- Loading skeletons
- Form validation on the booking note
- Confirmation dialog when cancelling an appointment

## 9. Accessibility
- Body text 17 px; all text AA, most AAA
- Status uses icon + text + colour
- Time slots are radio buttons with full date labels for screen readers
- Notifications list uses aria-live for new items
- Reduced-motion respected throughout

## 10. How success would be measured (planned, not yet run)
- Median time to book (target < 2 min)
- Share of results opened that lead to a 'message doctor' (clarity proxy)
- Missed-appointment rate after reminders
- Task success with participants aged 60+

## 11. What I'd do next
- Caregiver (proxy) accounts for managing a parent
- Video-visit waiting room
- Prescription refill flow
