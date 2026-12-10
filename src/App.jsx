import { useState, useEffect, useRef } from 'react';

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
 * @property {string|null} [dueTime]   M12: optional 'HH:MM'; empty = end of the due day
 * @property {string} createdDate      ISO 'YYYY-MM-DD'
 * @property {string} [context]                 M9: Markdown briefing for the next AI teammate
 * @property {string|null} [contextTool]        M9: one of CONTEXT_TOOLS, or null
 * @property {string|null} [vibe]               Vibe check: 'fire' | 'stuck' | 'ice', or null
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
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full py-0.5 pl-1.5 pr-2 text-xs font-semibold ${style.pill} ${className}`}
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
    dueTime: null,
    createdDate: isoDate(-1),
  },
  {
    id: 't5',
    title: 'About page',
    description: 'Short bio, photo and a link to the CV.',
    type: 'feature',
    status: 'todo',
    assignee: 'Claude',
    dueDate: isoDate(6),
    dueTime: null,
    createdDate: isoDate(-1),
  },
  {
    id: 't6',
    title: 'Contact form sends twice',
    description: 'Double click on submit sends two emails.',
    type: 'bug',
    status: 'todo',
    assignee: 'Claude Code',
    dueDate: isoDate(3),
    dueTime: null,
    createdDate: isoDate(0),
  },
  {
    id: 't2',
    title: 'Fix the mobile nav overlap',
    description: 'Menu covers the logo below 400px width.',
    type: 'bug',
    status: 'in-progress',
    assignee: 'Claude Code',
    dueDate: isoDate(1),
    dueTime: '17:30',
    createdDate: isoDate(-2),
    context: '## Background\n- Below 400px the mobile menu covers the logo.\n\n## Constraints\n- Keep the glass header, no new dependencies.\n\n## Tried so far\n- Increased z-index on the logo, didn\'t help.\n\n## Pick up\n- Check the header flex layout and the menu\'s absolute positioning.\n',
    contextTool: 'Claude',
    contextUpdatedAt: new Date(Date.now() + (-60) * 60_000).toISOString(),
  },
  {
    id: 't7',
    title: 'Project cards grid',
    description: 'Responsive grid for the portfolio projects.',
    type: 'feature',
    status: 'in-progress',
    assignee: 'Claude Code',
    dueDate: isoDate(2),
    dueTime: null,
    createdDate: isoDate(-1),
    context: '## Background\n- Portfolio needs a grid of 6 project cards with image, title and tags.\n\n## Constraints\n- Tailwind only, 3 columns on desktop, 1 on mobile, keep the glass style.\n\n## Tried so far\n- Generated a first grid, images stretch on Safari.\n\n## Pick up\n- Fix image aspect ratio with object-cover and aspect-video.\n',
    contextTool: 'Claude',
    contextUpdatedAt: new Date(Date.now() + (-150) * 60_000).toISOString(),
  },
  {
    id: 't8',
    title: 'Dark mode colors',
    description: 'Contrast check for the dark variant.',
    type: 'feature',
    status: 'in-progress',
    assignee: 'Alexandra',
    dueDate: isoDate(5),
    dueTime: null,
    createdDate: isoDate(-1),
  },
  {
    id: 't3',
    title: 'CV layout in one page',
    description: 'Fit experience + projects on a single A4 page.',
    type: 'feature',
    status: 'review',
    assignee: 'Claude',
    dueDate: isoDate(0),
    dueTime: '18:00',
    createdDate: isoDate(-3),
  },
  {
    id: 't9',
    title: 'Footer links broken',
    description: 'LinkedIn and GitHub links open 404.',
    type: 'bug',
    status: 'review',
    assignee: 'Claude Code',
    dueDate: isoDate(-1),
    dueTime: null,
    createdDate: isoDate(-3),
  },
  {
    id: 't10',
    title: 'Case study: VibeBoard',
    description: 'Write-up for the hackathon project.',
    type: 'feature',
    status: 'review',
    assignee: 'Alexandra',
    dueDate: isoDate(2),
    dueTime: null,
    createdDate: isoDate(0),
  },
  {
    id: 't4',
    title: 'PRD done',
    description: 'Review sections 1–7 and fill in all TODOs.',
    type: 'feature',
    status: 'done',
    assignee: 'Alexandra',
    dueDate: isoDate(-1),
    dueTime: null,
    createdDate: isoDate(-4),
  },
  {
    id: 't11',
    title: 'Design system',
    description: 'Colors, fonts and glass tokens in DESIGN.md.',
    type: 'feature',
    status: 'done',
    assignee: 'Alexandra',
    dueDate: isoDate(0),
    dueTime: null,
    createdDate: isoDate(-1),
  },
  {
    id: 't12',
    title: 'Fix due chip timezone',
    description: 'Due chip showed the wrong day after midnight.',
    type: 'bug',
    status: 'done',
    assignee: 'Claude Code',
    dueDate: isoDate(0),
    dueTime: null,
    createdDate: isoDate(-1),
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
  xs: 'h-5 w-5 text-[9px] ring-1', // 20px, team pills
  card: 'h-6 w-6 text-[10px]', // 24px, on task cards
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
      className="min-w-0 cursor-pointer appearance-none truncate whitespace-nowrap rounded-lg border border-white/80 bg-white/70 py-0.5 pl-2 pr-5 text-xs font-medium text-brand-primary opacity-0 shadow-sm outline-none transition duration-200 hover:bg-white focus:opacity-100 focus:ring-2 focus:ring-brand-primary/30 group-hover:opacity-100 group-focus-within:opacity-100"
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

// 'YYYY-MM-DD' for a local Date (toISOString would shift to UTC).
function isoLocal(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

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
 * M8 due-tint (+ M12 due time): derive the due state from dueDate and the optional
 * dueTime ('HH:MM'). Without a time, a task is due at the end of its due day.
 *   done                     -> neutral (always, even if it was overdue)
 *   no due date              -> neutral
 *   due moment has passed    -> overdue (to the minute when a time is set)
 *   less than 24 h left      -> warning
 *   due tomorrow             -> warning (the gap between "<24 h" and "2+ days")
 *   otherwise (2+ days out)  -> safe
 * Returns { state, label, title }.
 */
const validTime = (t) => (typeof t === 'string' && /^\d{2}:\d{2}$/.test(t) ? t : null);

function dueInfo(task, now = new Date()) {
  const time = validTime(task.dueTime);
  const at = time ? ` at ${time}` : '';
  const dateText = task.dueDate ? formatDate(task.dueDate) : 'No due date';
  if (task.status === 'done') {
    return { state: 'neutral', label: 'Done', title: `Done · was due ${dateText}${task.dueDate ? at : ''}` };
  }
  if (!task.dueDate) {
    return { state: 'neutral', label: 'No date', title: 'No due date' };
  }

  const dueDay = localDay(task.dueDate);
  const daysLeft = Math.round((dueDay - localDay()) / DAY_MS); // calendar days
  let dueAt;
  if (time) {
    const [h, m] = time.split(':').map(Number);
    dueAt = new Date(dueDay.getFullYear(), dueDay.getMonth(), dueDay.getDate(), h, m);
  } else {
    dueAt = new Date(dueDay.getFullYear(), dueDay.getMonth(), dueDay.getDate() + 1); // end of day
  }
  const msLeft = dueAt - now;

  if (msLeft <= 0) {
    if (daysLeft < 0) {
      const late = -daysLeft;
      return {
        state: 'overdue',
        label: `${late}d overdue`,
        title: `Overdue by ${late} day${late === 1 ? '' : 's'} · was due ${dateText}${at}`,
      };
    }
    // Due earlier today and the time has passed.
    const lateMin = Math.max(1, Math.floor(-msLeft / 60_000));
    const lateText = lateMin < 60 ? `${lateMin}m` : `${Math.floor(lateMin / 60)}h`;
    return { state: 'overdue', label: `${lateText} overdue`, title: `Overdue by ${lateText} · was due today${at}` };
  }
  if (daysLeft === 0) {
    return { state: 'warning', label: time ? `Today ${time}` : 'Due today', title: `Due today${at} · ${dateText}` };
  }
  if (daysLeft === 1) {
    return { state: 'warning', label: time ? `Tomorrow ${time}` : 'Tomorrow', title: `Due tomorrow${at} · ${dateText}` };
  }
  return {
    state: msLeft < DAY_MS ? 'warning' : 'safe',
    label: time ? `${dateText} ${time}` : dateText,
    title: `Due ${dateText}${at} · in ${daysLeft} days`,
  };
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
      className="-ml-1.5 flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium text-ink-primary/70 outline-none transition hover:bg-white/70 hover:text-brand-primary focus-visible:ring-2 focus-visible:ring-brand-primary/30"
    >
      {copied ? (
        <>
          <CheckIcon className="h-3 w-3 text-due-safe" />
          Copied
        </>
      ) : (
        <>
          <CopyIcon className="h-3 w-3" />
          Copy Context
        </>
      )}
    </button>
  );
}

// M12 "Ship it": confetti + pling when a task moves to Done.
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// A soft two-note "pling" made with the Web Audio API (no audio file).
let audioCtx = null;
function playPling() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx ??= new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t0 = audioCtx.currentTime;
    [
      [1046.5, 0], // C6
      [1568, 0.09], // G6, a moment later
    ].forEach(([freq, delay]) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = t0 + delay;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.6);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.65);
    });
  } catch {
    /* sound is a nice-to-have */
  }
}

// About one second of brand-blue and pink confetti on a throwaway canvas.
const CONFETTI_COLORS = ['#4A6CF7', '#F06CAB', '#8FA4FA', '#F7A8CD'];
function burstConfetti(x, y, { count = 70, duration = 1000 } = {}) {
  const dpr = window.devicePixelRatio || 1;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.dataset.confetti = '';
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '70' });
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const pieces = Array.from({ length: count }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4; // mostly upwards
    const speed = 4 + Math.random() * 6;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      w: 4 + Math.random() * 4,
      h: 2.5 + Math.random() * 2,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.4,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    };
  });

  const startedAt = performance.now();
  let last = startedAt;
  function frame(now) {
    const elapsed = now - startedAt;
    const step = Math.min((now - last) / 16.67, 3); // frame-rate independent
    last = now;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.globalAlpha = elapsed > duration * 0.65 ? Math.max(0, 1 - (elapsed - duration * 0.65) / (duration * 0.35)) : 1;
    for (const p of pieces) {
      p.vx *= 0.985 ** step;
      p.vy = p.vy * 0.985 ** step + 0.28 * step;
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.rot += p.vr * step;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (elapsed < duration) requestAnimationFrame(frame);
    else canvas.remove();
  }
  requestAnimationFrame(frame);
}

// M12 drag and drop: dataTransfer type for a dragged card.
const DRAG_TYPE = 'application/x-vibeboard-task';

// Controls on a card that must never start a drag (the title button is fine to drag from).
const NO_DRAG_SELECTOR = 'select, input, textarea, a, button:not([data-card-title]), [data-no-drag]';

// Vibe check: optional mood per task.
const VIBES = [
  { id: 'fire', emoji: '🔥', label: 'On fire' },
  { id: 'stuck', emoji: '😵‍💫', label: 'Stuck' },
  { id: 'ice', emoji: '🧊', label: 'On ice' },
];
const vibeOf = (id) => VIBES.find((v) => v.id === id) ?? null;

function SmileIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 14s1.5 2 4 2 4-2 4-2" />
      <line x1="9" x2="9.01" y1="9" y2="9" />
      <line x1="15" x2="15.01" y1="9" y2="9" />
    </svg>
  );
}

// Vibe check: the emoji spot on a card. Empty = faded smiley; click opens a tiny picker.
// Lives inside a clickable, draggable card, so it never opens the modal or starts a drag.
function VibePicker({ task, onVibe }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = vibeOf(task.vibe);
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);
  const stop = (e) => e.stopPropagation();
  const pick = (id) => {
    onVibe(task, id);
    setOpen(false);
  };
  return (
    <div
      ref={ref}
      data-no-drag
      className="relative"
      onClick={stop}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Escape') setOpen(false);
      }}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={current ? `Vibe: ${current.label}. Change vibe` : `Set a vibe for "${task.title}"`}
        title={current ? current.label : 'Set a vibe'}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-7 w-7 items-center justify-center rounded-full text-base leading-none outline-none transition hover:bg-white/80 focus-visible:ring-2 focus-visible:ring-brand-primary/30 ${
          open ? 'bg-white/80' : ''
        }`}
      >
        {current ? (
          <span aria-hidden="true">{current.emoji}</span>
        ) : (
          <SmileIcon className="h-4 w-4 text-ink-muted/50" />
        )}
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Vibe check"
          className="absolute right-0 top-full z-20 mt-1 flex animate-fade-in items-center gap-0.5 rounded-xl border border-white/90 bg-white/95 p-1 shadow-lg"
        >
          {VIBES.map((v) => (
            <button
              key={v.id}
              type="button"
              role="menuitemradio"
              aria-checked={task.vibe === v.id}
              title={v.label}
              aria-label={v.label}
              autoFocus={task.vibe ? task.vibe === v.id : v.id === 'fire'}
              onClick={() => pick(task.vibe === v.id ? null : v.id)}
              className={`flex h-8 w-8 items-center justify-center rounded-lg text-lg leading-none outline-none transition hover:bg-brand-primary/10 focus-visible:ring-2 focus-visible:ring-brand-primary/30 ${
                task.vibe === v.id ? 'bg-brand-primary/15' : ''
              }`}
            >
              {v.emoji}
            </button>
          ))}
          {current && (
            <button
              type="button"
              role="menuitem"
              onClick={() => pick(null)}
              className="ml-0.5 rounded-lg px-2 py-1 text-xs font-medium text-ink-muted outline-none hover:bg-white hover:text-ink-primary focus-visible:ring-2 focus-visible:ring-brand-primary/30"
            >
              Clear
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function TaskCard({ task, onOpen, onHandoff, onCopy, onVibe, isDragging, onDragStart, onDragEnd }) {
  const due = dueInfo(task);
  const dueStyle = DUE_STYLE[due.state];
  // Set on pointer down: did the gesture start on a button / select inside the card?
  const startedOnControl = useRef(false);
  return (
    // The whole card opens the modal on click; keyboard users get the title button.
    // (The card is no longer role="button" because it now contains the handoff select.)
    // M12: the card is draggable (native HTML5 DnD); a click without dragging still opens it.
    <article
      draggable
      data-task-id={task.id}
      onPointerDown={(e) => {
        startedOnControl.current = Boolean(e.target.closest(NO_DRAG_SELECTOR));
      }}
      onDragStart={(e) => {
        if (startedOnControl.current) {
          e.preventDefault();
          return;
        }
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData(DRAG_TYPE, task.id);
        e.dataTransfer.setData('text/plain', task.title);
        onDragStart(task.id);
      }}
      onDragEnd={onDragEnd}
      onClick={() => onOpen(task)}
      className={`glass group relative cursor-pointer p-5 text-left transition focus-within:ring-2 focus-within:ring-brand-primary/30 ${
        isDragging
          ? 'rotate-2 scale-[0.98] opacity-50 shadow-none'
          : 'hover:-translate-y-0.5 hover:bg-white/70'
      }`}
    >
      {/* Decorations clipped to the card's rounded corners; the card itself is not
          overflow-hidden so the vibe picker can open past its edge. */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        {/* M8 due-tint: overdue only, a faint red wash over the white glass */}
        {dueStyle.tint && <span className={`absolute inset-0 ${dueStyle.tint}`} />}
        <TypeStripe type={task.type} />
      </span>
      {/* Row 1: M6 type pill (left) + vibe check (right) */}
      <div className="relative -my-1 flex items-center justify-between gap-3">
        <TypePill type={task.type} />
        <VibePicker task={task} onVibe={onVibe} />
      </div>
      {/* Row 2: title */}
      <h3 className="relative mt-3 break-words font-heading text-[15px] font-semibold leading-snug text-ink-primary">
        <button
          type="button"
          data-card-title
          onClick={(e) => {
            e.stopPropagation();
            onOpen(task);
          }}
          className="block w-full cursor-pointer break-words text-left outline-none"
        >
          {task.title}
        </button>
      </h3>
      {/* Row 3: description, max 2 lines */}
      {task.description && (
        <p className="relative mt-2 line-clamp-2 break-words text-[13px] leading-snug text-ink-muted">
          {task.description}
        </p>
      )}
      {/* Footer: avatar · name · due chip on one centered line, always visible. */}
      <div className="relative mt-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar name={task.assignee} size="card" />
          <p className="truncate text-xs text-ink-primary">{task.assignee}</p>
        </div>
        <div className="flex shrink-0 items-center">
          {/* M8 due-tint: due chip (label, not just color) */}
          <span
            title={due.title}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${dueStyle.chip}`}
          >
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dueStyle.dot}`} />
            {due.label}
            <span className="sr-only"> ({due.title})</span>
          </span>
        </div>
      </div>
      {/* Footer, divided off across the full card width: M10 "Copy Context" on the left,
          M9 context age on the right. On hover / keyboard focus the M7 "Hand off to…"
          select fades in over the context age, so it takes no extra space. */}
      <div className="relative -mx-5 -mb-2 mt-4 flex items-center justify-between gap-2 border-t border-white/80 px-5 pt-3">
        <CopyContextButton task={task} onCopy={onCopy} />
        <div className="relative flex min-w-0 items-center justify-end">
          <span
            title={task.contextUpdatedAt ? `Context last updated ${timeAgo(task.contextUpdatedAt)}` : undefined}
            className="truncate whitespace-nowrap text-xs text-ink-muted transition-opacity duration-200 group-focus-within:opacity-0 group-hover:opacity-0"
          >
            {contextAge(task)}
          </span>
          <div className="absolute inset-y-0 right-0 flex items-center">
            <HandoffSelect task={task} onHandoff={onHandoff} />
          </div>
        </div>
      </div>
    </article>
  );
}

// M11 project-deliverables: the four pinned deliverable slots (PRD §5 Anchor).
const DEFAULT_ANCHORS = [
  { id: 'presentation', label: 'Presentation', url: null },
  { id: 'demo', label: 'Demo', url: 'https://vibecoding-project-tracker-drab.vercel.app' },
  { id: 'report', label: 'Report', url: null },
  { id: 'documentation', label: 'Documentation', url: 'https://github.com/lexayr/vibecoding-project-tracker' },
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
          className="font-heading text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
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

// M12 progress overview: counts for the header widget.
function progressStats(tasks) {
  const todayIso = isoLocal(localDay());
  let done = 0;
  let dueToday = 0;
  let overdue = 0;
  for (const task of tasks) {
    if (task.status === 'done') {
      done++;
      continue;
    }
    const state = dueInfo(task).state;
    if (state === 'overdue') overdue++;
    else if (task.dueDate === todayIso) dueToday++;
  }
  const total = tasks.length;
  return { total, done, open: total - done, dueToday, overdue, percent: total ? Math.round((done / total) * 100) : 0 };
}

// M12 progress overview, compact: 28px ring + "75% completed" + open / due today / overdue.
function ProgressSummary({ tasks }) {
  const stats = progressStats(tasks);
  const radius = 11;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - stats.percent / 100);
  return (
    <div role="group" aria-label="Progress" className="flex min-w-0 items-center gap-3">
      <svg viewBox="0 0 28 28" className="h-7 w-7 shrink-0 -rotate-90" aria-hidden="true">
        <circle cx="14" cy="14" r={radius} fill="none" strokeWidth="3.5" className="stroke-brand-primary/15" />
        <circle
          cx="14"
          cy="14"
          r={radius}
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          className="stroke-brand-primary"
          style={{
            strokeDashoffset: stats.percent === 0 ? circumference : offset,
            opacity: stats.percent === 0 ? 0 : 1,
            transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms',
          }}
        />
      </svg>
      <p
        className="whitespace-nowrap font-heading text-sm font-semibold text-ink-primary"
        title={stats.total ? `${stats.done} of ${stats.total} tasks done` : 'No tasks yet'}
      >
        {stats.percent}% completed
      </p>
      <span aria-hidden="true" className="h-4 w-px shrink-0 bg-ink-primary/10" />
      <dl className="flex items-center gap-3 whitespace-nowrap text-xs">
        {[
          ['open', stats.open, false],
          ['due today', stats.dueToday, false],
          ['overdue', stats.overdue, stats.overdue > 0],
        ].map(([label, value, alarm]) => (
          <div key={label} className="flex items-baseline gap-1">
            <dd className={`font-semibold ${alarm ? 'text-due-overdue' : 'text-ink-primary'}`}>{value}</dd>
            <dt className={alarm ? 'font-medium text-due-overdue' : 'text-ink-muted'}>{label}</dt>
          </div>
        ))}
      </dl>
    </div>
  );
}

// M7 task-owner: one small pill per team member; hover / focus shows "Driving <task>".
function TeamPill({ name, tasks }) {
  const open = tasks.filter((t) => t.assignee === name && t.status !== 'done');
  const driving = open.find((t) => t.status === 'in-progress') ?? open[0];
  // Vibe check: most common vibe across this member's open tasks (ties: VIBES order).
  const counts = VIBES.map((v) => [v, open.filter((t) => t.vibe === v.id).length]);
  const topVibe = counts.reduce((best, cur) => (cur[1] > best[1] ? cur : best), [null, 0])[0];
  const tip =
    (driving ? `Driving ${driving.title}` : 'Free to pick up something new.') +
    (topVibe ? ` · Mostly ${topVibe.label.toLowerCase()}` : '');
  const tipId = `team-tip-${name.replace(/\W+/g, '-')}`;
  return (
    <div className="group/pill relative">
      <div
        tabIndex={0}
        aria-describedby={tipId}
        className="flex items-center gap-1.5 rounded-full border border-white/80 bg-white/60 py-0.5 pl-0.5 pr-2 outline-none transition hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-brand-primary/30"
      >
        <Avatar name={name} size="xs" />
        <span className="whitespace-nowrap text-xs font-medium text-ink-primary">{name}</span>
        <span className="text-xs text-ink-muted">{open.length}</span>
        <span className="sr-only">open</span>
        {topVibe && (
          <span role="img" aria-label={`mostly ${topVibe.label}`} className="text-xs leading-none">
            {topVibe.emoji}
          </span>
        )}
      </div>
      <div
        id={tipId}
        role="tooltip"
        className="pointer-events-none absolute right-0 top-full z-30 mt-2 w-max max-w-[16rem] rounded-xl bg-ink-primary px-3 py-1.5 text-xs text-white opacity-0 shadow-lg transition-opacity duration-150 group-focus-within/pill:opacity-100 group-hover/pill:opacity-100"
      >
        {tip}
      </div>
    </div>
  );
}

// Slim glass row under the deliverables: progress left, team pills right.
function StatusRow({ tasks }) {
  return (
    <section
      aria-label="Progress and team"
      className="glass mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-2xl px-3 py-2"
    >
      <ProgressSummary tasks={tasks} />
      <div aria-label="Team" role="group" className="flex flex-wrap items-center gap-2">
        {TEAM.map((name) => (
          <TeamPill key={name} name={name} tasks={tasks} />
        ))}
      </div>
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

function Column({ stage, tasks, onOpen, onAdd, onHandoff, onCopy, onVibe, drag }) {
  // M12 drag and drop: highlight only when a card from another column hovers here.
  const isTarget = drag.overColumn === stage.id && drag.task && drag.task.status !== stage.id;
  return (
    <section
      onDragOver={(e) => {
        if (!drag.task) return;
        e.preventDefault(); // allow dropping here
        e.dataTransfer.dropEffect = 'move';
        if (drag.overColumn !== stage.id) drag.setOverColumn(stage.id);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget) && drag.overColumn === stage.id) {
          drag.setOverColumn(null);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        const id = e.dataTransfer.getData(DRAG_TYPE) || drag.task?.id;
        if (id) drag.onDrop(id, stage.id);
      }}
      className={`glass flex min-h-[24rem] flex-col gap-4 p-3 transition-colors duration-150 ${
        isTarget
          ? 'bg-brand-primary/10 outline-dashed outline-2 -outline-offset-4 outline-brand-primary/50'
          : 'bg-white/35'
      }`}
    >
      <header className="flex items-center justify-between px-2 pt-1">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${STAGE_DOT[stage.id]}`} />
          <h2 className="font-heading text-[15px] font-semibold text-ink-primary">{stage.label}</h2>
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
          <TaskCard
            key={task.id}
            task={task}
            onOpen={onOpen}
            onHandoff={onHandoff}
            onCopy={onCopy}
            onVibe={onVibe}
            isDragging={drag.task?.id === task.id}
            onDragStart={drag.start}
            onDragEnd={drag.end}
          />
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
    dueTime: null,
    createdDate: isoDate(0),
    context: CONTEXT_TEMPLATE,
    contextTool: null,
    vibe: null,
    contextUpdatedAt: null,
  };
}

// M9 context: "2 h ago"-style relative time for the context hint.
// Card footer: compact context age, e.g. "Context 2h ago" or "No context yet".
function contextAge(task, now = Date.now()) {
  if (!task.contextUpdatedAt || !cleanContext(task.context ?? '')) return 'No context yet';
  const minutes = Math.max(0, Math.floor((now - new Date(task.contextUpdatedAt).getTime()) / 60_000));
  if (minutes < 1) return 'Context just now';
  if (minutes < 60) return `Context ${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Context ${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `Context ${days}d ago`;
  return `Context ${formatDate(task.contextUpdatedAt.slice(0, 10))}`;
}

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
  const vibe = vibeOf(task.vibe);
  if (vibe) lines.push(`- **Vibe:** ${vibe.emoji} ${vibe.label}`);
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
            <div>
              <label htmlFor="due-date" className="block text-xs font-medium text-ink-muted">
                Due date <span className="font-normal">· time optional</span>
              </label>
              {/* M12 due time: optional; empty = end of the due day */}
              <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-2">
                <input
                  id="due-date"
                  type="date"
                  value={draft.dueDate || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      dueDate: e.target.value || null,
                      dueTime: e.target.value ? draft.dueTime ?? null : null,
                    })
                  }
                  className={fieldClass}
                />
                <input
                  type="time"
                  aria-label="Due time (optional, empty means end of day)"
                  title="Optional. Leave empty for end of day."
                  value={draft.dueTime || ''}
                  disabled={!draft.dueDate}
                  onChange={(e) => setDraft({ ...draft, dueTime: e.target.value || null })}
                  className={`${fieldClass} disabled:opacity-50`}
                />
              </div>
            </div>
          </div>
          {/* Vibe check: optional mood */}
          <div>
            <span id="vibe-label" className="block text-xs font-medium text-ink-muted">
              Vibe <span className="font-normal">· optional</span>
            </span>
            <div role="radiogroup" aria-labelledby="vibe-label" className="mt-1 flex flex-wrap gap-2">
              {[{ id: null, emoji: '', label: 'No vibe' }, ...VIBES].map((v) => {
                const active = (draft.vibe ?? null) === v.id;
                return (
                  <button
                    key={v.id ?? 'none'}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setDraft({ ...draft, vibe: v.id })}
                    className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-brand-primary/40 ${
                      active
                        ? 'border-brand-primary/40 bg-brand-primary/10 text-ink-primary'
                        : 'border-white/80 bg-white/80 text-ink-muted hover:text-ink-primary'
                    }`}
                  >
                    {v.emoji && <span aria-hidden="true">{v.emoji}</span>}
                    {v.label}
                  </button>
                );
              })}
            </div>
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

// Filter bar: quick chips to show only one owner's tasks or one task type.
function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
        active
          ? 'border-brand-primary bg-brand-primary text-white shadow-sm'
          : 'border-white/80 bg-white/60 text-ink-muted hover:bg-white hover:text-ink-primary'
      }`}
    >
      {children}
    </button>
  );
}

function FilterBar({ owner, type, onOwner, onType, shown, total }) {
  const filtered = owner !== 'all' || type !== 'all';
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 px-1">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Filter</span>
      <div className="flex flex-wrap items-center gap-1.5">
        <FilterChip active={owner === 'all'} onClick={() => onOwner('all')}>Everyone</FilterChip>
        {TEAM.map((name) => (
          <FilterChip key={name} active={owner === name} onClick={() => onOwner(name)}>
            {name === TEAM[0] ? `My tasks` : name}
          </FilterChip>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <FilterChip active={type === 'all'} onClick={() => onType('all')}>All types</FilterChip>
        <FilterChip active={type === 'feature'} onClick={() => onType('feature')}>Features</FilterChip>
        <FilterChip active={type === 'bug'} onClick={() => onType('bug')}>Bugs</FilterChip>
      </div>
      {filtered && (
        <span className="flex items-center gap-2 text-xs text-ink-muted">
          Showing {shown} of {total}
          <button
            type="button"
            onClick={() => {
              onOwner('all');
              onType('all');
            }}
            className="font-medium text-brand-primary hover:underline"
          >
            Clear
          </button>
        </span>
      )}
    </div>
  );
}

export default function App() {
  // M4 data-model: tasks live in localStorage, seeded on first load.
  const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', SEED_TASKS);

  // M12: re-render once a minute so due states and the progress stats stay current.
  const [, setMinute] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setMinute((m) => m + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  // M5 crud-modal: the task currently open in the modal (null = closed).
  const [editing, setEditing] = useState(null);

  // Filter bar: show only one person's tasks and/or one task type.
  const [filterOwner, setFilterOwner] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const matchesFilter = (task) =>
    (filterOwner === 'all' || task.assignee === filterOwner) &&
    (filterType === 'all' || task.type === filterType);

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

  // Vibe check: set or clear a task's mood straight from the card.
  function setVibe(task, vibe) {
    setTasks(tasks.map((t) => (t.id === task.id ? { ...t, vibe } : t)));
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
      // M12: moving it to Done via the status dropdown + Save ships it.
      if (before && before.status !== 'done' && task.status === 'done') shipIt(task.id);
    }
    setEditing(null);
  }

  function deleteTask(id) {
    setTasks(tasks.filter((t) => t.id !== id));
    setEditing(null);
  }

  // M12 "Ship it": the sound plays right away (inside the user's gesture); the confetti
  // waits for the next render so it can start from the card's new spot in Done.
  const [celebration, setCelebration] = useState(null);

  function shipIt(taskId) {
    playPling();
    if (!prefersReducedMotion()) setCelebration({ taskId, key: Date.now() });
  }

  useEffect(() => {
    if (!celebration) return;
    const card = document.querySelector(`[data-task-id="${CSS.escape(celebration.taskId)}"]`);
    const rect = card?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + Math.min(rect.height / 2, 60) : window.innerHeight / 2;
    burstConfetti(x, y);
  }, [celebration]);

  // M12 drag and drop: which card is being dragged, and which column it hovers.
  const [draggingId, setDraggingId] = useState(null);
  const [overColumn, setOverColumn] = useState(null);

  function moveTask(id, status) {
    const task = tasks.find((t) => t.id === id);
    if (!task || task.status === status) return;
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status } : t)));
    if (status === 'done') shipIt(id);
  }

  const drag = {
    task: tasks.find((t) => t.id === draggingId) ?? null,
    overColumn,
    setOverColumn,
    start: setDraggingId,
    end: () => {
      setDraggingId(null);
      setOverColumn(null);
    },
    onDrop: (id, status) => {
      moveTask(id, status);
      setDraggingId(null);
      setOverColumn(null);
    },
  };

  // M11 project-deliverables: the four pinned links, persisted on every change.
  const [storedAnchors, setAnchors] = useLocalStorage('vibetracker.anchors', DEFAULT_ANCHORS);
  const anchors = normalizeAnchors(storedAnchors);

  function updateAnchor(id, url) {
    setAnchors(anchors.map((a) => (a.id === id ? { ...a, url } : a)));
  }

  return (
    <div className="min-h-screen px-8 py-8">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <img src="/vibeboard-logo.svg" alt="" width="36" height="36" className="h-9 w-9 shrink-0" />
          <div className="min-w-0">
            <h1 className="font-heading text-xl font-semibold leading-tight text-brand-primary">
              VibeBoard<span className="text-brand-accent">.</span>
            </h1>
            <p className="truncate text-[13px] text-ink-muted">
              Track every vibecoding task from first prompt to shipped feature.
            </p>
          </div>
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

      {/* One slim row: M12 progress on the left, M7 team pills on the right. */}
      <StatusRow tasks={tasks} />

      <FilterBar
        owner={filterOwner}
        type={filterType}
        onOwner={setFilterOwner}
        onType={setFilterType}
        shown={tasks.filter(matchesFilter).length}
        total={tasks.length}
      />

      <main className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage) => (
          <Column
            key={stage.id}
            stage={stage}
            tasks={tasks.filter((task) => task.status === stage.id && matchesFilter(task))}
            onOpen={setEditing}
            onAdd={(status) => setEditing(emptyTask(status))}
            onHandoff={handoffTask}
            onCopy={copyContext}
            onVibe={setVibe}
            drag={drag}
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
