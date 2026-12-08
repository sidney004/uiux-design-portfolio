# Tandem: Productivity · Team workspace

> **Self-initiated concept.** Tandem is a fictional product designed for this portfolio. It was not commissioned by a client, and no user research or usability testing has been conducted yet.

Plan, schedule and collaborate in one focused workspace.

**Live case study:** https://sidney004.github.io/uiux-design-portfolio/#/case/productivity · **Interactive prototype:** https://sidney004.github.io/uiux-design-portfolio/#/app/productivity

| Role | Platform | Typography | Palette |
|---|---|---|---|
| Sole designer, concept to coded prototype | Web app (desktop + mobile) | Montserrat + Inter | `#5b3df5` `#e24e2c` `#1d1730` `#f2effc` `#15803d` `#a15c07` |

## 1. The problem
Small creative teams split their work across a task app, a calendar and a chat tool. Context gets lost, deadlines collide, and nobody can see at a glance what's at risk this week.

## 2. Who it's for (provisional persona)
**Mateo, 29**, Design lead at a six-person studio

> "I don't need more features. I need to see what's late before my client does."

**Needs**
- See project health at a glance
- Move tasks quickly between stages
- Discuss a task without leaving it

**Frustrations**
- Notifications with no context
- Calendars disconnected from tasks
- Settings buried three levels deep

_This persona is based on desk research and assumptions, not interviews. Validating it would be the first research step._

## 3. Design goals
1. Surface at-risk work on the project dashboard
2. Create and move a task in under 10 seconds
3. Keep conversation attached to the work

## 4. User flows
**Plan the week:** Project dashboard → Board → Create task → Assign & date → Calendar

**Collaborate on a task:** Notification → Task detail → Comment & mention → Move to Review

## 5. Wireframes
Low-fidelity wireframes for dashboard, board, calendar, task are rendered on the live case study page.

## 6. High-fidelity screens (in the prototype)
- [Project dashboard](https://sidney004.github.io/uiux-design-portfolio/#/app/productivity/dashboard)
- [Task management](https://sidney004.github.io/uiux-design-portfolio/#/app/productivity/board)
- [Calendar](https://sidney004.github.io/uiux-design-portfolio/#/app/productivity/calendar)
- [Collaboration](https://sidney004.github.io/uiux-design-portfolio/#/app/productivity/inbox)
- [User settings](https://sidney004.github.io/uiux-design-portfolio/#/app/productivity/settings)

## 7. Key design decisions
### 'At risk' as a first-class concept
Tasks due within two days that aren't in Review are flagged on the dashboard and the board, so risk is visible without opening a report.

### Keyboard-first board
Tasks move between columns with a select menu or by dragging, so the board works with a mouse, a keyboard or a screen reader.

### Energetic but controlled colour
Violet for primary actions, coral reserved for urgency. Neutral surfaces keep long working sessions comfortable.

### Comments live on the task
The collaboration inbox links each mention back to its task, and replying happens in context.

## 8. States and edge cases covered
- Drag-and-drop with drop-target highlighting
- Create-task validation
- Task completion animation
- At-risk and overdue badges
- Calendar day selection and empty days
- Unread mentions and mark-all-read
- Comment posting with optimistic update
- Settings saved toast, and theme and density toggles

## 9. Accessibility
- Board fully operable without drag (move-to menu)
- Calendar days have full date labels
- Colour plus labels for priority and status
- Visible focus on every interactive element
- Mobile layout replaces the sidebar with a bottom navigation bar

## 10. How success would be measured (planned, not yet run)
- Time to create and schedule a task (target < 10 s)
- Number of overdue tasks discovered by clients vs by the team
- Share of discussion that happens in task comments vs chat
- Weekly retention of planning on the calendar view

## 11. What I'd do next
- Workload view per teammate
- Recurring tasks
- Slack and email integrations
