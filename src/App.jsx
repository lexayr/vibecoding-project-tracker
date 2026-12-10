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

function formatDate(iso) {
  if (!iso) return 'No due date';
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

function TaskCard({ task }) {
  return (
    <article className="glass p-4 transition hover:-translate-y-0.5 hover:bg-white/70">
      <h3 className="text-sm font-medium text-ink-primary">{task.title}</h3>
      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{task.description}</p>
      )}
      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs text-ink-muted">{formatDate(task.dueDate)}</span>
        <span className="flex items-center gap-2">
          <span className="text-xs text-ink-muted">{task.assignee}</span>
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-primary/10 text-[11px] font-semibold text-brand-primary ring-2 ring-white"
            title={task.assignee}
          >
            {initials(task.assignee)}
          </span>
        </span>
      </div>
    </article>
  );
}

function Column({ stage, tasks }) {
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
      </header>
      {tasks.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/90 p-4 text-center text-xs text-ink-muted">
          Nothing here yet. Your next idea fits right here.
        </p>
      ) : (
        tasks.map((task) => <TaskCard key={task.id} task={task} />)
      )}
    </section>
  );
}

export default function App() {
  // M4 data-model: tasks live in localStorage, seeded on first load.
  const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', SEED_TASKS);

  // TODO M5 crud-modal:
  //   const [editing, setEditing] = useState(null);
  //
  // TODO M11 project-deliverables:
  //   const [anchors, setAnchors] = useLocalStorage('vibetracker.anchors', [...]);

  return (
    <div className="min-h-screen px-8 py-8">
      <header className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold text-brand-primary">
            VibeBoard<span className="text-brand-accent">.</span>
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Track every vibecoding task from first prompt to shipped feature.
          </p>
        </div>
      </header>

      {/* TODO M11 project-deliverables: render the Anchor Board (Presentation / Demo / Report / Documentation) above the board. */}

      {/* TODO M5 crud-modal: "+" button + edit-on-click modal. */}
      <main className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage) => (
          <Column
            key={stage.id}
            stage={stage}
            tasks={tasks.filter((task) => task.status === stage.id)}
          />
        ))}
      </main>
    </div>
  );
}
