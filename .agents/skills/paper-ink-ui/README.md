# Paper + Ink Sketch UI Skill

A reusable, framework-agnostic frontend design skill compatible with both **Google Antigravity** and **Claude Code**.

It captures a calm, tactile **"clean paper + ink sketch"** aesthetic: warm dot-grid paper, blurred peach ambient glows, two-weight `Inter` headings with hand-drawn orange swooshes, `Caveat` handwritten callouts, `JetBrains Mono` tabular data, ink line-art SVG illustrations, and smooth GSAP 3 drawing animations.

---

## Installation

### Google Antigravity
- **Workspace (per-project):** Already discovered automatically when placed at `.agents/skills/paper-ink-ui/` in your repo.
- **Global (all projects):** Copy the `paper-ink-ui` folder to `~/.gemini/config/skills/paper-ink-ui/`.

### Claude Code
- **Workspace (per-project):** Copy the `paper-ink-ui` folder to `.claude/skills/paper-ink-ui/`.
- **Global (all projects):** Copy the `paper-ink-ui` folder to `~/.claude/skills/paper-ink-ui/`.

*(Tip on macOS/Linux/Git Bash: you can symlink `.claude/skills/paper-ink-ui` → `../../.agents/skills/paper-ink-ui` to maintain a single source of truth.)*

---

## Skill Structure

```text
paper-ink-ui/
├── SKILL.md                        # Core principles, rules, workflow, and checklist
├── README.md                       # Installation & usage guide
└── references/
    ├── tokens-and-css.md           # Palette, dot-grid, glows, typography, components, receipt modal
    ├── ink-illustrations.md        # SVG wobble filter, hatching, puppet rigging, Caveat annotations
    └── gsap-motion.md              # GSAP 3 timelines, strokeDashoffset draw-in, reduced-motion
```

---

## Example Prompts

- *"Build a personal expense tracker dashboard using the `paper-ink-ui` skill."*
- *"Restyle my existing login and settings pages with `paper-ink-ui`."*
- *"Create an invoice & receipt viewer component following `paper-ink-ui`."*

