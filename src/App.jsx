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

function TaskCard({ task, onOpen }) {
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(task)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpen(task)}
      className="glass cursor-pointer p-4 text-left transition hover:-translate-y-0.5 hover:bg-white/70 focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
    >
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

function Column({ stage, tasks, onOpen, onAdd }) {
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
        tasks.map((task) => <TaskCard key={task.id} task={task} onOpen={onOpen} />)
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
      <form onSubmit={handleSubmit} className="glass-strong w-full max-w-lg p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold text-ink-primary">
            {isNew ? 'New task' : 'Edit task'}
          </h2>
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
            <Field label="Type">
              <select value={draft.type} onChange={set('type')} className={fieldClass}>
                <option value="feature">Feature</option>
                <option value="bug">Bug</option>
              </select>
            </Field>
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

  function saveTask(task) {
    if (task.id === null) {
      setTasks([...tasks, { ...task, id: crypto.randomUUID() }]);
    } else {
      setTasks(tasks.map((t) => (t.id === task.id ? task : t)));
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
      <header className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold text-brand-primary">
            VibeBoard<span className="text-brand-accent">.</span>
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Track every vibecoding task from first prompt to shipped feature.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(emptyTask())}
          className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-primary/25 transition hover:bg-brand-primary/90"
        >
          + New task
        </button>
      </header>

      {/* TODO M11 project-deliverables: render the Anchor Board (Presentation / Demo / Report / Documentation) above the board. */}

      <main className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage) => (
          <Column
            key={stage.id}
            stage={stage}
            tasks={tasks.filter((task) => task.status === stage.id)}
            onOpen={setEditing}
            onAdd={(status) => setEditing(emptyTask(status))}
          />
        ))}
      </main>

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
