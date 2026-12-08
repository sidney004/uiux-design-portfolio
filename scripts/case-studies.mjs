// Regenerates case-studies/*.md from src/projects.js so the markdown never drifts from the site.
//   node scripts/case-studies.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { projects } from "../src/projects.js";

const site = "https://sidney004.github.io/uiux-design-portfolio/#";
mkdirSync("case-studies", { recursive: true });
projects.forEach((p, i) => {
  const md = `# ${p.brand}: ${p.category}

> **Self-initiated concept.** ${p.brand} is a fictional product designed for this portfolio. It was not commissioned by a client, and no user research or usability testing has been conducted yet.

${p.tagline}

**Live case study:** ${site}/case/${p.id} · **Interactive prototype:** ${site}/app/${p.id}

| Role | Platform | Typography | Palette |
|---|---|---|---|
| Sole designer, concept to coded prototype | ${p.platform} | ${p.fonts} | ${p.palette.map((c) => `\`${c}\``).join(" ")} |

## 1. The problem
${p.problem}

## 2. Who it's for (provisional persona)
**${p.persona.name}**, ${p.persona.role}

> "${p.persona.quote}"

**Needs**
${p.persona.needs.map((x) => `- ${x}`).join("\n")}

**Frustrations**
${p.persona.frustrations.map((x) => `- ${x}`).join("\n")}

_This persona is based on desk research and assumptions, not interviews. Validating it would be the first research step._

## 3. Design goals
${p.goals.map((g, k) => `${k + 1}. ${g}`).join("\n")}

## 4. User flows
${p.flows.map((f) => `**${f.name}:** ${f.steps.join(" → ")}`).join("\n\n")}

## 5. Wireframes
Low-fidelity wireframes for ${p.wireframes.join(", ")} are rendered on the live case study page.

## 6. High-fidelity screens (in the prototype)
${p.screens.map(([r, l]) => `- [${l}](${site}/app/${p.id}/${r})`).join("\n")}

## 7. Key design decisions
${p.decisions.map((d) => `### ${d.title}\n${d.body}`).join("\n\n")}

## 8. States and edge cases covered
${p.states.map((s) => `- ${s}`).join("\n")}

## 9. Accessibility
${p.a11y.map((s) => `- ${s}`).join("\n")}

## 10. How success would be measured (planned, not yet run)
${p.measures.map((s) => `- ${s}`).join("\n")}

## 11. What I'd do next
${p.next.map((s) => `- ${s}`).join("\n")}
`;
  writeFileSync(`case-studies/0${i + 1}-${p.id}.md`, md);
  console.log(`case-studies/0${i + 1}-${p.id}.md`);
});
