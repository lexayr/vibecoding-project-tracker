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

function TaskCard({ task, onOpen, onHandoff }) {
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
      {/* Footer: avatar · name · due chip on one centered line.
          M7 task-owner: on hover / keyboard focus the "Hand off to…" select takes the
          chip's place (absolutely positioned, so it never reserves space). */}
      <div className="relative mt-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar name={task.assignee} size="card" />
          <p className="truncate text-sm text-ink-primary">{task.assignee}</p>
        </div>
        <div className="relative flex shrink-0 items-center">
          {/* M8 due-tint: due chip (label, not just color) */}
          <span
            title={due.title}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold transition-opacity duration-200 group-focus-within:opacity-0 group-hover:opacity-0 ${dueStyle.chip}`}
          >
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dueStyle.dot}`} />
            {due.label}
            <span className="sr-only"> ({due.title})</span>
          </span>
          <div className="absolute right-0 top-1/2 flex -translate-y-1/2">
            <HandoffSelect task={task} onHandoff={onHandoff} />
          </div>
        </div>
      </div>
    </article>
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

// M7 task-owner: handoff toast with a 200 ms fade (DESIGN.md §7).
function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      <div
        role="status"
        aria-live="polite"
        className={`glass-strong flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-ink-primary shadow-glass transition-opacity duration-200 ${
          toast.visible ? 'animate-fade-in opacity-100' : 'opacity-0'
        }`}
      >
        {toast.name && <Avatar name={toast.name} size="sm" />}
        {toast.text}
      </div>
    </div>
  );
}

function Column({ stage, tasks, onOpen, onAdd, onHandoff }) {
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
          <TaskCard key={task.id} task={task} onOpen={onOpen} onHandoff={onHandoff} />
        ))
      )}
    </section>
  );
}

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
  };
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

function TaskModal({ task, onSave, onDelete, onClose }) {
  const [draft, setDraft] = useState(task);
  const isNew = task.id === null;
  const set = (key) => (e) => setDraft({ ...draft, [key]: e.target.value });

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!draft.title.trim()) return;
    onSave({ ...draft, title: draft.title.trim() });
  }

  function handleDelete() {
    if (window.confirm("Delete this task? This can't be undone.")) onDelete(task.id);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/30 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={handleSubmit}
        className="glass-strong relative w-full max-w-lg overflow-hidden p-6 pl-7"
      >
        <TypeStripe type={draft.type} />
        <div className="mb-5 flex items-center gap-3">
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

        <div className="space-y-4">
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
        </div>

        <div className="mt-6 flex items-center justify-between">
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

  // TODO M11 project-deliverables:
  //   const [anchors, setAnchors] = useLocalStorage('vibetracker.anchors', [...]);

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

      {/* TODO M11 project-deliverables: render the Anchor Board (Presentation / Demo / Report / Documentation) above the board. */}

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
          />
        ))}
      </main>

      <Toast toast={toast} />

      {editing && (
        <TaskModal
          key={editing.id ?? 'new'}
          task={editing}
          onSave={saveTask}
          onDelete={deleteTask}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
