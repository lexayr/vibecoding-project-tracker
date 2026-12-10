# Vibecoding Project Tracker — Design

**Status:** Hackathon starter design doc · completed (`design-done`).

**Why this file exists.** This tracker is your tool. It should look like *your* tool — not a generic Kanban with default Tailwind blue. Twenty minutes of design decisions here will be visible on every screen for as long as you use this tracker.

**Who owns this.** You. Fill it in right after (or alongside) the PRD review in M2. Before you start M4 (`data-model`), this file should be filled in and the colors should already be in `tailwind.config.js`.

---

## 1. Mood / vibe

One sentence that captures the feeling the tracker should leave you with.

Frosted glass over a soft blue-to-pink sky: a light, airy and modern board where every task floats clearly in its column and nothing feels heavy.

Two or three references that capture the vibe (links to dribbble shots, screenshots of apps you admire, Pinterest boards — anything visual):

- "Planova" project board shot (clean Kanban structure: column headers with a colored dot and count badge, airy cards, status pills, slim progress bars). We borrow the structure, not the purple look.
- "pro:manage" board shot (white airy cards, priority pills like HIGH / MED / LOW, slim progress bars, "+ New Card" links in column headers, friendly empty state with a call-to-action). Again: structure and airiness, not a copy.
- Apple visionOS / macOS Sonoma widgets (frosted glass panels with subtle white borders)
- Linear (calm density, clear hierarchy)

Anti-references — what we are explicitly **not** trying to look like:

- Heavy enterprise boards (Jira): grey, dense, many toolbars.
- A 1:1 copy of the reference: no violet primary, no illustrated folder icons.

## 2. Color palette

These are the colors the build milestones will reference. Once chosen, paste the hex values into `tailwind.config.js` so you and your AI teammates can use Tailwind utility classes (e.g. `bg-brand-primary`, `border-due-warning`).

### Brand

| Token | Hex | Where it shows up |
|---|---|---|
| `brand-primary` | `#4A6CF7` | Header, "+" button, focus rings |
| `brand-accent` | `#F06CAB` | Highlights, hover states, links |
| `surface-page` | `#EEF2FF` (base of a soft gradient: sky blue `#DCE8FF` → lavender `#ECE4FF` → blush pink `#FCE1EE`) | Page background |
| `surface-card` | `#FFFFFF` at 55 % opacity + 16 px backdrop blur (glass), border `#FFFFFF` at 70 % | Card background |
| `text-primary` | `#1A2240` | Body text |
| `text-muted` | `#6A7189` | Captions, dates, counts |

In `tailwind.config.js` the text tokens are named `ink-primary` / `ink-muted` (classes read `text-ink-primary`). Glass is a ready-made class: `glass` for cards/columns, `glass-strong` for the modal (see `src/index.css`). Column header dots: To Do `#A3AAB8`, In Progress `#4A6CF7`, Review `#F06CAB`, Done `#2FB38A`. Fonts: `font-heading`, `font-sans`, `font-mono`.

### Task type (M6 `tag-style`)

| Token | Hex | When used |
|---|---|---|
| `type-feature` | `#3DA5F4` | Cards tagged `feature` (accent stripe + icon) |
| `type-bug` | `#F25C7A` | Cards tagged `bug` (accent stripe + icon) |

### Due-date states (M8 `due-tint`)

| Token | Hex | When used |
|---|---|---|
| `due-safe` | `#2FB38A` | More than 2 days out |
| `due-warning` | `#F5A524` | Less than 24 hours |
| `due-overdue` | `#E5484D` | Past due |
| `due-neutral` | `#A3AAB8` | Done (overrides date) |

## 3. Typography

| Role | Font | Why |
|---|---|---|
| Heading | Plus Jakarta Sans | Modern, rounded geometric sans that matches the soft glass look. |
| Body | Inter | Highly legible at 12–14 px, where most card text lives. |
| Monospace (tags, badges, code) | JetBrains Mono | Clear for prompt snippets and tags; signals "this is code context". |

Suggested sizes (override only if the design demands it):

- Page title: 24 px / semibold
- Section header: 16 px / semibold uppercase
- Card title: 14 px / medium
- Body: 14 px / regular
- Caption: 12 px / regular muted

## 4. Component principles

One short sentence per element. These set the tone for the build phase. The modal and the anchor board should both feel like they came from this doc, whichever AI teammate generated them.

- **Cards:** Glass panels (white 55 %, backdrop-blur, 1px white border, rounded-2xl, soft shadow); task-type color as a small pill and icon, a slim progress-style due bar at the bottom.
- **Buttons:** Primary is solid brand-primary, rounded-xl, generous padding; secondary buttons are glass with a white border; pink only for the one key highlight.
- **Modal:** Centered, max-w-lg, stronger glass (white 75 %, blur 24 px), rounded-3xl, backdrop text-primary at 30 % with blur.
- **Empty states:** Dashed white border on glass, muted text, encouraging and never sad.
- **Drag affordance (if used):** None for now: status changes via the dropdown in the modal. Columns show a colored dot + count badge in the header.

## 5. Voice / microcopy

Three lines of microcopy that capture the tone of the product. Keep it short — these are the words a stressed user reads at 11pm.

| Where | Text |
|---|---|
| "+" button label | + New task |
| Empty column placeholder | Nothing here yet. Your next idea fits right here. |
| Toast after "Copy as Prompt Context" | Context copied. Paste it into your AI and keep vibing. |
| Confirm-delete message | Delete this task? This can't be undone. |
| Handoff toast (M7 `task-owner`) | Handed off to {name}. They've got it from here. |

## 6. Logo / wordmark

The tracker probably doesn't need a logo, but it does need a name and a wordmark style.

- **Product name:** VibeBoard
- **Wordmark style:** "VibeBoard" in Plus Jakarta Sans bold, brand-primary, with a small pink dot after the name. No icon.

## 7. Out of scope (this hackathon)

To keep design tight, the following are explicitly not part of `design-done`:

- A dark mode toggle. Pick one mode and ship it.
- Multiple themes. One brand, applied consistently.
- Animations beyond a 200 ms fade on toast notifications.
- A custom icon set. Use [Lucide icons](https://lucide.dev) via Tailwind classes if you need any.

---

*DESIGN.md version: hackathon-starter v1*
