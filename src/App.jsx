import { useState, useEffect } from 'react';

/**
 * Vibecoding Project Tracker — starter scaffold.
 *
 * This file is intentionally almost empty. The boilerplate (Vite, React,
 * Tailwind) is configured for you, plus a few shared constants and a
 * localStorage helper. Everything visible on screen, you build.
 *
 * Where to start (build sequence in Phase 3):
 *   - M4  data-model    : render the four columns and the task cards below.
 *   - M5  crud-modal    : add the "+" button modal and the edit-on-click modal.
 *   - M6  tag-style     : feature vs. bug color coding (uses DESIGN.md §2 colors).
 *   - M7  task-owner    : assignee badge (you or an AI teammate) + "Hand off to..." dropdown.
 *   - M8  due-tint      : color cards by due date (uses DESIGN.md §2 due-state colors).
 *   - M9  context       : a curated Context briefing field on the modal.
 *   - M10 copy-prompt   : a "Copy as Prompt Context" button that serializes the task + context.
 *   - M11 project-deliverables : the Anchor Board above the Kanban.
 *   - M12 secret-sauce  : the one open-ended thing that makes your tracker yours.
 *
 * Search the file for `TODO M<n>` to find the right hook for each milestone.
 */

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {'feature'|'bug'} type
 * @property {'todo'|'in-progress'|'review'|'done'} status
 * @property {string} assignee
 * @property {string|null} dueDate     ISO 'YYYY-MM-DD'
 * @property {string} createdDate      ISO 'YYYY-MM-DD'
 * @property {string} [context]                 M9: Markdown briefing for the next AI teammate
 * @property {string|null} [contextTool]        M9: one of CONTEXT_TOOLS, or null
 * @property {string|null} [contextUpdatedAt]   M9: ISO timestamp, set automatically on save
 */

// The four columns of the board, in render order.
// Use these IDs everywhere — do not invent new ones.
export const STAGES = [
  { id: 'todo',        label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'review',      label: 'Review' },
  { id: 'done',        label: 'Done' },
];

// Replace these placeholders with your name and your AI teammates from PRD §8 before M4.
// They become the only valid values for `Task.assignee`.
export const TEAM = ['Alexandra', 'Claude Code', 'Claude'];

/**
 * A tiny localStorage hook — survives reloads, no library needed.
 *
 * Usage:
 *   const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', []);
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw != null ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* quota or private-mode error — silently ignore for hackathon */
    }
  }, [key, value]);

  return [value, setValue];
}

// Column header dot colors (DESIGN.md §2).
const STAGE_DOT = {
  'todo': 'bg-due-neutral',
  'in-progress': 'bg-brand-primary',
  'review': 'bg-brand-accent',
  'done': 'bg-due-safe',
};

// M6 tag-style: Lucide icons ("sparkles" and "bug"), inlined so no icon package is needed.
function SparklesIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
      <path d="M20 3v4" />
      <path d="M22 5h-4" />
      <path d="M4 17v2" />
      <path d="M5 18H3" />
    </svg>
  );
}

// M10 copy-context: Lucide "copy" and "check".
function CopyIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

function CheckIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function BugIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m8 2 1.88 1.88" />
      <path d="M14.12 3.88 16 2" />
      <path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1" />
      <path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6" />
      <path d="M12 20v-9" />
      <path d="M6.53 9C4.6 8.8 3 7.1 3 5" />
      <path d="M6 13H2" />
      <path d="M3 21c0-2.1 1.7-3.9 3.8-4" />
      <path d="M20.97 5c0 2.1-1.6 3.8-3.5 4" />
      <path d="M22 13h-4" />
      <path d="M17.2 17c2.1.1 3.8 1.9 3.8 4" />
    </svg>
  );
}

// M6 tag-style: one color scheme per task type, shared by the card and the modal.
// Full class strings (no string building) so Tailwind keeps them in the build.
const TYPE_STYLE = {
  feature: {
    label: 'Feature',
    Icon: SparklesIcon,
    stripe: 'bg-type-feature',
    pill: 'bg-type-feature/15 text-ink-primary', // navy label on a light tint: ~13:1
    icon: 'text-type-feature',
    selected: 'border-type-feature bg-type-feature/10 text-type-feature ring-2 ring-type-feature/20',
  },
  bug: {
    label: 'Bug',
    Icon: BugIcon,
    stripe: 'bg-type-bug',
    pill: 'bg-type-bug/15 text-ink-primary', // navy label on a light tint: ~13:1
    icon: 'text-type-bug',
    selected: 'border-type-bug bg-type-bug/10 text-type-bug ring-2 ring-type-bug/20',
  },
};

// M6 tag-style: type pill (icon + label), used on the card and in the modal header.
function TypePill({ type, className = '' }) {
  const style = TYPE_STYLE[type] ?? TYPE_STYLE.feature;
  const { Icon } = style;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full py-0.5 pl-1.5 pr-2 text-[11px] font-semibold ${style.pill} ${className}`}
    >
      <Icon className={`h-3 w-3 ${style.icon}`} />
      {style.label}
    </span>
  );
}

// M6 tag-style: thin type stripe on the left edge. The parent needs
// `relative overflow-hidden` so the stripe is clipped to its rounded corners.
function TypeStripe({ type }) {
  const style = TYPE_STYLE[type] ?? TYPE_STYLE.feature;
  return <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${style.stripe}`} />;
}

// Offset a date by n days and return 'YYYY-MM-DD'.
function isoDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

// M4 data-model: seed tasks so the board is not empty on first load (4 mock tasks, one per column).
const SEED_TASKS = [
  {
    id: 't1',
    title: 'Write the hero copy',
    description: 'Short headline + subline for the landing page.',
    type: 'feature',
    status: 'todo',
    assignee: 'Alexandra',
    dueDate: isoDate(4),
    createdDate: isoDate(-1),
  },
  {
    id: 't2',
    title: 'Fix the mobile nav overlap',
    description: 'Menu covers the logo below 400px width.',
    type: 'bug',
    status: 'in-progress',
    assignee: 'Claude Code',
    dueDate: isoDate(1),
    createdDate: isoDate(-2),
  },
  {
    id: 't3',
    title: 'CV layout in one page',
    description: 'Fit experience + projects on a single A4 page.',
    type: 'feature',
    status: 'review',
    assignee: 'Claude',
    dueDate: isoDate(0),
    createdDate: isoDate(-3),
  },
  {
    id: 't4',
    title: 'PRD done',
    description: 'Review sections 1–7 and fill in all TODOs.',
    type: 'feature',
    status: 'done',
    assignee: 'Alexandra',
    dueDate: isoDate(-1),
    createdDate: isoDate(-4),
  },
];

function initials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

// M7 task-owner: one solid avatar color per TEAM member, from the DESIGN.md palette.
const MEMBER_AVATAR = {
  'Alexandra': 'bg-brand-accent text-white',
  'Claude Code': 'bg-brand-primary text-white',
  'Claude': 'bg-type-feature text-ink-primary',
};

const AVATAR_SIZE = {
  sm: 'h-6 w-6 text-[10px]',
  card: 'h-7 w-7 text-[11px]', // 28px, on task cards
  md: 'h-8 w-8 text-xs',
  lg: 'h-10 w-10 text-sm',
};

function Avatar({ name, size = 'md', className = '' }) {
  return (
    <span
      title={name}
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-heading font-bold shadow-sm ring-2 ring-white ${
        AVATAR_SIZE[size]
      } ${MEMBER_AVATAR[name] ?? 'bg-ink-muted text-white'} ${className}`}
    >
      {initials(name)}
    </span>
  );
}

// M7 task-owner: compact "Hand off to…" select. Lives inside a clickable card,
// so it stops its events from reaching the card (which would open the modal).
function HandoffSelect({ task, onHandoff }) {
  const others = TEAM.filter((name) => name !== task.assignee);
  const stop = (e) => e.stopPropagation();
  return (
    <select
      value=""
      aria-label={`Hand off "${task.title}" to another team member`}
      onClick={stop}
      onMouseDown={stop}
      onKeyDown={stop}
      onChange={(e) => e.target.value && onHandoff(task, e.target.value)}
      className="cursor-pointer appearance-none whitespace-nowrap rounded-lg border border-white/80 bg-white/70 py-0.5 pl-2 pr-5 text-[11px] font-medium text-brand-primary opacity-0 shadow-sm outline-none transition duration-200 hover:bg-white focus:opacity-100 focus:ring-2 focus:ring-brand-primary/30 group-hover:opacity-100 group-focus-within:opacity-100"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234A6CF7' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 0.3rem center',
        backgroundSize: '0.7rem',
      }}
    >
      <option value="" disabled>
        Hand off to…
      </option>
      {others.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </select>
  );
}

function formatDate(iso) {
  if (!iso) return 'No due date';
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

// M8 due-tint: the due chip is the one due signal per card (DESIGN.md §2).
// Overdue cards also get a very subtle red wash. Full class strings for Tailwind.
const DUE_STYLE = {
  safe: {
    chip: 'bg-due-safe/15 text-ink-primary',
    dot: 'bg-due-safe',
  },
  warning: {
    chip: 'bg-due-warning/25 text-ink-primary',
    dot: 'bg-due-warning',
  },
  overdue: {
    tint: 'bg-due-overdue/5',
    chip: 'bg-due-overdue text-white',
    dot: 'bg-white',
  },
  neutral: {
    chip: 'bg-due-neutral/20 text-ink-muted',
    dot: 'bg-due-neutral',
  },
};

// Local midnight for an ISO 'YYYY-MM-DD' (or today when omitted).
function localDay(iso) {
  if (iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * M8 due-tint: derive the due state from the existing fields (no new field).
 * A task is due at the end of its due day.
 *   done              -> neutral (always, even if it was overdue)
 *   no due date       -> neutral
 *   due date passed   -> overdue
 *   due today         -> warning (less than 24 h left)
 *   due tomorrow      -> warning (the 24–48 h gap between "<24 h" and ">2 days")
 *   2+ days out       -> safe
 * Returns { state, label, title }.
 */
function dueInfo(task) {
  const dateText = task.dueDate ? formatDate(task.dueDate) : 'No due date';
  if (task.status === 'done') {
    return { state: 'neutral', label: 'Done', title: `Done · was due ${dateText}` };
  }
  if (!task.dueDate) {
    return { state: 'neutral', label: 'No date', title: 'No due date' };
  }

  const today = localDay();
  const due = localDay(task.dueDate);
  const daysLeft = Math.round((due - today) / DAY_MS);

  if (daysLeft < 0) {
    const late = -daysLeft;
    return {
      state: 'overdue',
      label: `${late}d overdue`,
      title: `Overdue by ${late} day${late === 1 ? '' : 's'} · was due ${dateText}`,
    };
  }
  if (daysLeft === 0) {
    return { state: 'warning', label: 'Due today', title: `Due today · ${dateText}` };
  }
  if (daysLeft === 1) {
    return { state: 'warning', label: 'Tomorrow', title: `Due tomorrow · ${dateText}` };
  }
  return { state: 'safe', label: dateText, title: `Due ${dateText} · in ${daysLeft} days` };
}

// M10 copy-context: always-visible ghost button ("Copy Context") for the card's bottom row.
// After a successful copy it shows a check and "Copied" for a moment.
function CopyContextButton({ task, onCopy }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(id);
  }, [copied]);
  return (
    <button
      type="button"
      aria-label={copied ? 'Context copied' : `Copy Context for "${task.title}"`}
      onClick={async (e) => {
        e.stopPropagation();
        if (await onCopy(task)) setCopied(true);
      }}
      onKeyDown={(e) => e.stopPropagation()}
      className="-ml-1.5 flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-xs font-medium text-ink-primary/75 outline-none transition hover:bg-white/70 hover:text-brand-primary focus-visible:ring-2 focus-visible:ring-brand-primary/30"
    >
      {copied ? (
        <>
          <CheckIcon className="h-3.5 w-3.5 text-due-safe" />
          Copied
        </>
      ) : (
        <>
          <CopyIcon className="h-3.5 w-3.5" />
          Copy Context
        </>
      )}
    </button>
  );
}

function TaskCard({ task, onOpen, onHandoff, onCopy }) {
  const due = dueInfo(task);
  const dueStyle = DUE_STYLE[due.state];
  return (
    // The whole card opens the modal on click; keyboard users get the title button.
    // (The card is no longer role="button" because it now contains the handoff select.)
    <article
      onClick={() => onOpen(task)}
      className="glass group relative cursor-pointer overflow-hidden p-5 pl-6 text-left transition focus-within:ring-2 focus-within:ring-brand-primary/30 hover:-translate-y-0.5 hover:bg-white/70"
    >
      {/* M8 due-tint: overdue only, a faint red wash over the white glass */}
      {dueStyle.tint && (
        <span aria-hidden="true" className={`pointer-events-none absolute inset-0 ${dueStyle.tint}`} />
      )}
      <TypeStripe type={task.type} />
      {/* Title takes the remaining width and wraps before it reaches the
          M6 tag-style type pill in the top-right corner. */}
      <div className="relative flex items-start gap-3">
        <h3 className="min-w-0 flex-1 text-sm font-medium leading-snug text-ink-primary">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(task);
            }}
            className="block w-full break-words text-left outline-none"
          >
            {task.title}
          </button>
        </h3>
        <TypePill type={task.type} className="shrink-0" />
      </div>
      {task.description && (
        <p className="relative mt-1.5 line-clamp-2 break-words text-xs leading-relaxed text-ink-muted">
          {task.description}
        </p>
      )}
      {/* Footer: avatar · name · due chip on one centered line, always visible. */}
      <div className="relative mt-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar name={task.assignee} size="card" />
          <p className="truncate text-sm text-ink-primary">{task.assignee}</p>
        </div>
        <div className="flex shrink-0 items-center">
          {/* M8 due-tint: due chip (label, not just color) */}
          <span
            title={due.title}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ${dueStyle.chip}`}
          >
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dueStyle.dot}`} />
            {due.label}
            <span className="sr-only"> ({due.title})</span>
          </span>
        </div>
      </div>
      {/* Bottom row (thin divider above): M10 "Copy Context" is always visible;
          the M7 "Hand off to…" select fades in on hover / keyboard focus. The row is
          always there for the copy button, so the select adds no extra height. */}
      <div className="relative -mb-2 mt-3 flex items-center justify-between gap-2 border-t border-ink-primary/[0.07] pt-1.5">
        <CopyContextButton task={task} onCopy={onCopy} />
        <HandoffSelect task={task} onHandoff={onHandoff} />
      </div>
    </article>
  );
}

// M11 project-deliverables: the four pinned deliverable slots (PRD §5 Anchor).
const DEFAULT_ANCHORS = [
  { id: 'presentation', label: 'Presentation', url: null },
  { id: 'demo', label: 'Demo', url: null },
  { id: 'report', label: 'Report', url: null },
  { id: 'documentation', label: 'Documentation', url: null },
];

// Always four slots in a fixed order, whatever is (or isn't) in localStorage.
function normalizeAnchors(stored) {
  const list = Array.isArray(stored) ? stored : [];
  return DEFAULT_ANCHORS.map((slot) => {
    const saved = list.find((a) => a && a.id === slot.id);
    return { ...slot, url: typeof saved?.url === 'string' && saved.url.trim() ? saved.url : null };
  });
}

// "figma.com/file/…" -> "https://figma.com/file/…" (only when no scheme was typed).
function normalizeUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  return /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

const isOpenableUrl = (url) => /^https?:\/\/\S+$/i.test(url ?? '');

function ExternalLinkIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

function AnchorCard({ anchor, onChange }) {
  const filled = Boolean(anchor.url);
  const inputId = `anchor-${anchor.id}`;
  return (
    <div className="glass flex flex-col gap-2 px-4 py-3">
      <div className="flex items-center gap-2">
        {/* Status dot: hollow when empty, solid green once a link is added */}
        <span
          aria-hidden="true"
          className={`h-2.5 w-2.5 shrink-0 rounded-full transition-colors ${
            filled ? 'bg-due-safe' : 'border-2 border-due-neutral'
          }`}
        />
        <label htmlFor={inputId} className="min-w-0 flex-1 truncate font-heading text-sm font-semibold text-ink-primary">
          {anchor.label}
          <span className="sr-only">{filled ? ' (linked)' : ' (no link yet)'}</span>
        </label>
        {isOpenableUrl(anchor.url) && (
          <a
            href={anchor.url}
            target="_blank"
            rel="noreferrer"
            title={`Open ${anchor.label}`}
            aria-label={`Open ${anchor.label} in a new tab`}
            className="-mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-ink-muted transition hover:bg-white/70 hover:text-brand-primary"
          >
            <ExternalLinkIcon className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
      <input
        id={inputId}
        type="url"
        inputMode="url"
        spellCheck={false}
        value={anchor.url ?? ''}
        onChange={(e) => onChange(anchor.id, e.target.value.trim() ? e.target.value : null)}
        onBlur={(e) => onChange(anchor.id, normalizeUrl(e.target.value))}
        placeholder="Paste a link…"
        className="w-full rounded-lg border border-white/80 bg-white/70 px-2.5 py-1.5 text-xs text-ink-primary outline-none placeholder:text-ink-muted focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20"
      />
    </div>
  );
}

// M11 project-deliverables: one compact row of four glass cards above the board.
function AnchorBoard({ anchors, onChange }) {
  const linked = anchors.filter((a) => a.url).length;
  return (
    <section aria-labelledby="deliverables-heading" className="mb-5">
      <div className="mb-2 flex items-baseline justify-between px-1">
        <h2
          id="deliverables-heading"
          className="font-heading text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          Project deliverables
        </h2>
        <span className="text-xs text-ink-muted">
          {linked} of {anchors.length} linked
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {anchors.map((anchor) => (
          <AnchorCard key={anchor.id} anchor={anchor} onChange={onChange} />
        ))}
      </div>
    </section>
  );
}

// M7 task-owner (optional): who is driving what right now.
function TeamStrip({ tasks }) {
  return (
    <section aria-label="Team" className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
      {TEAM.map((name) => {
        const open = tasks.filter((t) => t.assignee === name && t.status !== 'done');
        const driving = open.find((t) => t.status === 'in-progress') ?? open[0];
        return (
          <div key={name} className="glass flex items-center gap-3 px-4 py-3">
            <Avatar name={name} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate font-heading text-sm font-semibold text-ink-primary">{name}</p>
                <span className="shrink-0 rounded-full bg-white/80 px-2 py-0.5 text-xs font-medium text-ink-muted">
                  {open.length} open
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-ink-muted">
                {driving ? (
                  <>
                    Driving <span className="font-medium text-ink-primary">{driving.title}</span>
                  </>
                ) : (
                  'Free to pick up something new.'
                )}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}

// Toast with a 200 ms fade (DESIGN.md §7): M7 handoffs and M10 copy confirmations.
// `atTop` moves it out of the way of the modal's buttons while the modal is open.
function Toast({ toast, atTop = false }) {
  if (!toast) return null;
  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-[60] flex justify-center px-4 ${
        atTop ? 'top-6' : 'bottom-6'
      }`}
    >
      <div
        role="status"
        aria-live="polite"
        className={`glass-strong flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-ink-primary shadow-glass transition-opacity duration-200 ${
          toast.visible ? 'animate-fade-in opacity-100' : 'opacity-0'
        }`}
      >
        {toast.name && <Avatar name={toast.name} size="sm" />}
        {toast.icon === 'check' && (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-due-safe text-white">
            <CheckIcon className="h-3.5 w-3.5" />
          </span>
        )}
        {toast.text}
      </div>
    </div>
  );
}

function Column({ stage, tasks, onOpen, onAdd, onHandoff, onCopy }) {
  return (
    <section className="glass flex min-h-[24rem] flex-col gap-3 bg-white/35 p-3">
      <header className="flex items-center justify-between px-2 pt-1">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${STAGE_DOT[stage.id]}`} />
          <h2 className="font-heading text-sm font-semibold text-ink-primary">{stage.label}</h2>
          <span className="rounded-full bg-white/80 px-2 py-0.5 text-xs font-medium text-ink-muted">
            {tasks.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onAdd(stage.id)}
          className="text-xs font-medium text-brand-primary hover:underline"
        >
          + New card
        </button>
      </header>
      {tasks.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/90 p-4 text-center text-xs text-ink-muted">
          Nothing here yet. Your next idea fits right here.
        </p>
      ) : (
        tasks.map((task) => (
          <TaskCard key={task.id} task={task} onOpen={onOpen} onHandoff={onHandoff} onCopy={onCopy} />
        ))
      )}
    </section>
  );
}

// M9 context: where the context was last used (PRD §5 contextTool).
export const CONTEXT_TOOLS = ['Claude', 'ChatGPT', 'Cursor', 'Lovable', 'Replit', 'Other'];

// M9 context: starting template for new tasks.
const CONTEXT_TEMPLATE = `## Background
- 

## Constraints
- 

## Tried so far
- 

## Pick up
- `;

// M5 crud-modal: one modal for create and edit.
function emptyTask(status = 'todo') {
  return {
    id: null,
    title: '',
    description: '',
    type: 'feature',
    status,
    assignee: TEAM[0],
    dueDate: isoDate(3),
    createdDate: isoDate(0),
    context: CONTEXT_TEMPLATE,
    contextTool: null,
    contextUpdatedAt: null,
  };
}

// M9 context: "2 h ago"-style relative time for the context hint.
function timeAgo(iso, now = Date.now()) {
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (seconds < 45) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return `on ${formatDate(iso.slice(0, 10))}`;
}

// M10 copy-context: tidy the Context field for pasting.
// - drops template sections that were never filled in (a heading with only empty bullets)
// - drops empty bullets inside filled sections
// - nests the context headings one level under "## Context"
function cleanContext(markdown = '') {
  const isEmptyLine = (l) => /^\s*(?:[-*+]|\d+[.)])?\s*$/.test(l);
  const sections = [];
  let current = { heading: null, body: [] };
  for (const line of markdown.replace(/\r\n/g, '\n').split('\n')) {
    if (/^#{1,6}\s/.test(line)) {
      sections.push(current);
      current = { heading: line, body: [] };
    } else {
      current.body.push(line);
    }
  }
  sections.push(current);

  return sections
    .map(({ heading, body }) => {
      if (body.every(isEmptyLine)) return null;
      // Keep blank lines (paragraph breaks) but not empty bullets like "- ".
      const kept = body.filter((l) => !isEmptyLine(l) || !l.trim());
      const text = kept.join('\n').replace(/\n{3,}/g, '\n\n').trim();
      if (!heading) return text;
      const [, hashes, title] = heading.match(/^(#{1,6})\s+(.*)$/);
      const level = Math.min(6, Math.max(3, hashes.length + 1));
      return `${'#'.repeat(level)} ${title.trim()}\n${text}`;
    })
    .filter(Boolean)
    .join('\n\n');
}

// M10 copy-context: the Markdown block that "Copy Context" puts on the clipboard.
function buildContextMarkdown(task) {
  const type = (TYPE_STYLE[task.type] ?? TYPE_STYLE.feature).label;
  const status = STAGES.find((s) => s.id === task.status)?.label ?? task.status;
  const context = cleanContext(task.context ?? '');
  const lines = [
    `# ${task.title.trim() || 'Untitled task'}`,
    '',
    "Here's the briefing for a task I'm working on. Read it first, then help me continue from where it stands.",
    '',
    `- **Type:** ${type}`,
    `- **Status:** ${status}`,
    `- **Owner:** ${task.assignee}`,
    `- **Due:** ${dueInfo(task).title.replace(/^Due /, '')}`, // "tomorrow · 11 Dec"
  ];
  if (task.description?.trim()) {
    lines.push('', '## Description', '', task.description.trim());
  }
  lines.push('', '## Context', '', context || '_No context written yet._');
  if (task.contextUpdatedAt || task.contextTool) {
    const parts = [];
    if (task.contextUpdatedAt) {
      parts.push(
        `Context last updated ${new Date(task.contextUpdatedAt).toLocaleString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })}`
      );
    }
    if (task.contextTool) parts.push(`last used with ${task.contextTool}`);
    lines.push('', `_${parts.join(' · ')}_`);
  }
  return lines.join('\n') + '\n';
}

// Copy text to the clipboard; falls back to execCommand where the async API is blocked.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

// M9 context (stretch): a tiny Markdown renderer for the live preview.
// It builds React elements (never raw HTML), so pasted content can't inject markup.
// Supports: # / ## / ### headings, - and 1. lists, > quotes, ``` code blocks,
// `code`, **bold**, *italic* / _italic_, [links](https://…) and --- rules.
const INLINE_MD = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)|(_[^_\s][^_]*_)|(\[[^\]]+\]\([^)\s]+\))/g;

function renderInline(text, keyBase = 'i') {
  const out = [];
  let last = 0;
  let match;
  const re = new RegExp(INLINE_MD.source, 'g'); // fresh state per call (bold recurses)
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const token = match[0];
    const key = `${keyBase}-${match.index}`;
    if (match[1]) {
      out.push(
        <code key={key} className="rounded bg-ink-primary/5 px-1 py-0.5 font-mono text-[0.85em]">
          {token.slice(1, -1)}
        </code>
      );
    } else if (match[2]) {
      out.push(
        <strong key={key} className="font-semibold">
          {renderInline(token.slice(2, -2), key)}
        </strong>
      );
    } else if (match[3] || match[4]) {
      out.push(<em key={key}>{token.slice(1, -1)}</em>);
    } else {
      const [, label, href] = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      out.push(
        /^https?:\/\//i.test(href) ? (
          <a key={key} href={href} target="_blank" rel="noreferrer" className="text-brand-primary underline">
            {label}
          </a>
        ) : (
          label
        )
      );
    }
    last = match.index + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function MarkdownPreview({ source }) {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  const isBullet = (l) => /^\s*[-*+](\s+.*)?$/.test(l) && !/^\s*([-*])\1{2,}\s*$/.test(l);
  const isNumbered = (l) => /^\s*\d+[.)]\s+/.test(l);
  const isSpecial = (l) =>
    /^#{1,3}\s/.test(l) || /^```/.test(l) || /^>/.test(l) || isBullet(l) || isNumbered(l) || /^\s*([-*])\1{2,}\s*$/.test(l);

  while (i < lines.length) {
    const line = lines[i];
    const key = `b${i}`;
    if (!line.trim()) {
      i++;
    } else if (/^```/.test(line)) {
      const code = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
      i++; // closing fence
      blocks.push(
        <pre key={key} className="overflow-x-auto rounded-lg bg-ink-primary/5 p-2 font-mono text-[11px]">
          <code>{code.join('\n')}</code>
        </pre>
      );
    } else if (/^#{1,3}\s/.test(line)) {
      const [, hashes, text] = line.match(/^(#{1,3})\s+(.*)$/) ?? [null, '#', line.replace(/^#+\s*/, '')];
      const size = ['text-base', 'text-sm', 'text-sm'][hashes.length - 1];
      blocks.push(
        <p key={key} className={`font-heading font-semibold text-ink-primary ${size}`}>
          {renderInline(text, key)}
        </p>
      );
      i++;
    } else if (/^\s*([-*])\1{2,}\s*$/.test(line)) {
      blocks.push(<hr key={key} className="border-white" />);
      i++;
    } else if (isBullet(line) || isNumbered(line)) {
      const numbered = isNumbered(line);
      const items = [];
      while (i < lines.length && (numbered ? isNumbered(lines[i]) : isBullet(lines[i]))) {
        const text = lines[i].replace(numbered ? /^\s*\d+[.)]\s+/ : /^\s*[-*+]\s*/, '');
        if (text.trim()) items.push(<li key={i}>{renderInline(text, `${key}-${i}`)}</li>);
        i++;
      }
      if (items.length) {
        blocks.push(
          numbered ? (
            <ol key={key} className="list-decimal space-y-0.5 pl-5">{items}</ol>
          ) : (
            <ul key={key} className="list-disc space-y-0.5 pl-5">{items}</ul>
          )
        );
      }
    } else if (/^>/.test(line)) {
      const quote = [];
      while (i < lines.length && /^>/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ''));
      blocks.push(
        <blockquote key={key} className="border-l-2 border-brand-accent/60 pl-3 text-ink-muted">
          {renderInline(quote.join(' '), key)}
        </blockquote>
      );
    } else {
      const para = [];
      while (i < lines.length && lines[i].trim() && !isSpecial(lines[i])) para.push(lines[i++].trim());
      blocks.push(<p key={key}>{renderInline(para.join(' '), key)}</p>);
    }
  }

  if (!blocks.length) {
    return <p className="text-ink-muted">Nothing to preview yet.</p>;
  }
  return <div className="space-y-2">{blocks}</div>;
}

const fieldClass =
  'mt-1 w-full rounded-xl border border-white/80 bg-white/80 px-3 py-2 text-sm text-ink-primary outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20';

function Field({ label, children }) {
  return (
    <label className="block text-xs font-medium text-ink-muted">
      {label}
      {children}
    </label>
  );
}

function TaskModal({ task, onSave, onDelete, onClose, onCopy }) {
  // M9 context: tasks saved before M9 have no context fields yet.
  const [draft, setDraft] = useState(() => ({
    ...task,
    context: task.context ?? '',
    contextTool: task.contextTool ?? null,
    contextUpdatedAt: task.contextUpdatedAt ?? null,
  }));
  const isNew = task.id === null;
  const set = (key) => (e) => setDraft({ ...draft, [key]: e.target.value });

  // M9 context: keep the "last updated … ago" hint fresh while the modal is open.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  function editContext(e) {
    setDraft({ ...draft, context: e.target.value, contextUpdatedAt: new Date().toISOString() });
    setNow(Date.now());
  }

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!draft.title.trim()) return;
    // M9 context: the timestamp only moves when the context text really changed.
    const contextChanged = draft.context !== (task.context ?? '');
    onSave({
      ...draft,
      title: draft.title.trim(),
      contextUpdatedAt: contextChanged ? new Date().toISOString() : task.contextUpdatedAt ?? null,
    });
  }

  function handleDelete() {
    if (window.confirm("Delete this task? This can't be undone.")) onDelete(task.id);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/30 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* M9 context: wider (max-w-3xl) for the side-by-side preview; the body scrolls
          inside so the type stripe stays pinned to the left edge. */}
      <form
        onSubmit={handleSubmit}
        className="glass-strong relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden p-6 pl-7"
      >
        <TypeStripe type={draft.type} />
        <div className="mb-5 flex shrink-0 items-center gap-3">
          <h2 className="min-w-0 flex-1 font-heading text-lg font-semibold text-ink-primary">
            {isNew ? 'New task' : 'Edit task'}
          </h2>
          <TypePill type={draft.type} className="shrink-0" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full px-2 text-xl leading-none text-ink-muted hover:text-ink-primary"
          >
            ×
          </button>
        </div>

        <div className="-mx-1 min-h-0 flex-1 space-y-4 overflow-y-auto px-1 pb-1">
          <Field label="Title">
            <input
              autoFocus
              required
              value={draft.title}
              onChange={set('title')}
              placeholder="Fix the nav on mobile"
              className={fieldClass}
            />
          </Field>
          <Field label="Description">
            <textarea
              rows={3}
              value={draft.description}
              onChange={set('description')}
              placeholder="What needs to happen?"
              className={fieldClass}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span id="type-label" className="block text-xs font-medium text-ink-muted">
                Type
              </span>
              <div role="radiogroup" aria-labelledby="type-label" className="mt-1 grid grid-cols-2 gap-2">
                {Object.entries(TYPE_STYLE).map(([value, style]) => {
                  const active = draft.type === value;
                  const { Icon } = style;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setDraft({ ...draft, type: value })}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-brand-primary/40 ${
                        active
                          ? style.selected
                          : 'border-white/80 bg-white/80 text-ink-muted hover:text-ink-primary'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {style.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <Field label="Status">
              <select value={draft.status} onChange={set('status')} className={fieldClass}>
                {STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Assignee">
              <select value={draft.assignee} onChange={set('assignee')} className={fieldClass}>
                {TEAM.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Due date">
              <input
                type="date"
                value={draft.dueDate || ''}
                onChange={(e) => setDraft({ ...draft, dueDate: e.target.value || null })}
                className={fieldClass}
              />
            </Field>
          </div>
          {!isNew && (
            <p className="text-xs text-ink-muted">Created {formatDate(draft.createdDate)}</p>
          )}

          {/* M9 context: Markdown briefing for the next AI teammate (or future you) */}
          <section aria-labelledby="context-label" className="border-t border-white/80 pt-4">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <label
                  id="context-label"
                  htmlFor="context-input"
                  className="font-heading text-sm font-semibold text-ink-primary"
                >
                  Context
                </label>
                <p className="text-xs text-ink-muted">
                  A Markdown briefing for the next AI teammate, or future you.
                </p>
              </div>
              <p
                className="shrink-0 text-xs text-ink-muted"
                title={draft.contextUpdatedAt ? new Date(draft.contextUpdatedAt).toLocaleString('en-GB') : undefined}
              >
                {draft.contextUpdatedAt
                  ? `Last updated ${timeAgo(draft.contextUpdatedAt, now)}`
                  : 'Not edited yet'}
              </p>
            </div>
            <div className="mt-2 grid gap-3 md:grid-cols-2">
              <textarea
                id="context-input"
                rows={12}
                value={draft.context}
                onChange={editContext}
                placeholder={CONTEXT_TEMPLATE}
                spellCheck
                className={`${fieldClass} resize-y font-mono text-xs leading-relaxed`}
              />
              <div aria-label="Markdown preview" className="flex min-h-0 flex-col">
                <span className="sr-only">Preview</span>
                <div className="mt-1 h-full max-h-[18.5rem] min-h-[10rem] overflow-y-auto rounded-xl border border-dashed border-white bg-white/40 px-3 py-2 text-xs leading-relaxed text-ink-primary">
                  <MarkdownPreview source={draft.context} />
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <label htmlFor="context-tool" className="text-xs font-medium text-ink-muted">
                AI tool <span className="font-normal">(optional)</span>
              </label>
              <select
                id="context-tool"
                value={draft.contextTool ?? ''}
                onChange={(e) => setDraft({ ...draft, contextTool: e.target.value || null })}
                className="rounded-lg border border-white/80 bg-white/80 px-2 py-1 text-xs text-ink-primary outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20"
              >
                <option value="">Not set</option>
                {CONTEXT_TOOLS.map((tool) => (
                  <option key={tool} value={tool}>
                    {tool}
                  </option>
                ))}
              </select>
            </div>
          </section>
        </div>

        <div className="mt-6 flex shrink-0 items-center justify-between">
          {!isNew ? (
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-xl px-3 py-2 text-sm font-medium text-due-overdue hover:bg-due-overdue/10"
            >
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            {/* M10 copy-context: copies what is in the modal right now (unsaved edits included) */}
            <button
              type="button"
              onClick={() => onCopy(draft)}
              className="flex items-center gap-1.5 rounded-xl border border-white/90 bg-white/60 px-4 py-2 text-sm font-medium text-ink-primary hover:bg-white"
            >
              <CopyIcon className="h-4 w-4 text-ink-muted" />
              Copy Context
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/90 bg-white/60 px-4 py-2 text-sm font-medium text-ink-primary hover:bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-primary/90"
            >
              {isNew ? 'Add task' : 'Save'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function App() {
  // M4 data-model: tasks live in localStorage, seeded on first load.
  const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', SEED_TASKS);

  // M5 crud-modal: the task currently open in the modal (null = closed).
  const [editing, setEditing] = useState(null);

  // M7 task-owner: toast shown after a handoff ({ text, name, key, visible } or null).
  const [toast, setToast] = useState(null);

  // Keyed on the toast id only, so a new handoff restarts the timers.
  const toastKey = toast?.key;
  useEffect(() => {
    if (!toastKey) return;
    const hide = setTimeout(() => setToast((t) => t && { ...t, visible: false }), 2600);
    const remove = setTimeout(() => setToast(null), 2800); // after the 200 ms fade-out
    return () => {
      clearTimeout(hide);
      clearTimeout(remove);
    };
  }, [toastKey]);

  function announceHandoff(name) {
    setToast({
      text: `Handed off to ${name}. They've got it from here.`,
      name,
      key: Date.now(),
      visible: true,
    });
  }

  // M10 copy-context: copy the briefing and confirm with the DESIGN.md §5 toast.
  async function copyContext(task) {
    const ok = await copyText(buildContextMarkdown(task));
    setToast({
      text: ok
        ? 'Context copied. Paste it into your AI and keep vibing.'
        : "Couldn't copy. Your browser blocked the clipboard.",
      icon: ok ? 'check' : null,
      key: Date.now(),
      visible: true,
    });
    return ok;
  }

  function handoffTask(task, name) {
    if (name === task.assignee) return;
    setTasks(tasks.map((t) => (t.id === task.id ? { ...t, assignee: name } : t)));
    announceHandoff(name);
  }

  function saveTask(task) {
    if (task.id === null) {
      setTasks([...tasks, { ...task, id: crypto.randomUUID() }]);
    } else {
      const before = tasks.find((t) => t.id === task.id);
      setTasks(tasks.map((t) => (t.id === task.id ? task : t)));
      // Changing the assignee in the modal is a handoff too.
      if (before && before.assignee !== task.assignee) announceHandoff(task.assignee);
    }
    setEditing(null);
  }

  function deleteTask(id) {
    setTasks(tasks.filter((t) => t.id !== id));
    setEditing(null);
  }

  // M11 project-deliverables: the four pinned links, persisted on every change.
  const [storedAnchors, setAnchors] = useLocalStorage('vibetracker.anchors', DEFAULT_ANCHORS);
  const anchors = normalizeAnchors(storedAnchors);

  function updateAnchor(id, url) {
    setAnchors(anchors.map((a) => (a.id === id ? { ...a, url } : a)));
  }

  return (
    <div className="min-h-screen px-8 py-8">
      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-primary">
            VibeBoard<span className="text-brand-accent">.</span>
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Track every vibecoding task from first prompt to shipped feature.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(emptyTask())}
          className="shrink-0 rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white shadow-md shadow-brand-primary/25 transition hover:bg-brand-primary/90"
        >
          + New task
        </button>
      </header>

      <AnchorBoard anchors={anchors} onChange={updateAnchor} />

      <TeamStrip tasks={tasks} />

      <main className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage) => (
          <Column
            key={stage.id}
            stage={stage}
            tasks={tasks.filter((task) => task.status === stage.id)}
            onOpen={setEditing}
            onAdd={(status) => setEditing(emptyTask(status))}
            onHandoff={handoffTask}
            onCopy={copyContext}
          />
        ))}
      </main>

      <Toast toast={toast} atTop={Boolean(editing)} />

      {editing && (
        <TaskModal
          key={editing.id ?? 'new'}
          task={editing}
          onSave={saveTask}
          onCopy={copyContext}
          onDelete={deleteTask}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
