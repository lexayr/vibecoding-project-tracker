/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Design tokens from DESIGN.md (M3 design-done) — glass / blue-pink theme
        brand: {
          primary: '#4A6CF7', // periwinkle blue
          accent: '#F06CAB',  // soft pink
        },
        surface: {
          page: '#EEF2FF',
          card: 'rgba(255, 255, 255, 0.55)', // glass
        },
        ink: {
          primary: '#1A2240',
          muted: '#6A7189',
        },
        // M6 tag-style
        type: {
          feature: '#3DA5F4', // sky blue  -> bg-type-feature
          bug: '#F25C7A',     // rose      -> bg-type-bug
        },
        // M8 due-tint
        due: {
          safe: '#2FB38A',
          warning: '#F5A524',
          overdue: '#E5484D',
          neutral: '#A3AAB8',
        },
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      // M7 task-owner: 200 ms fade for the handoff toast (DESIGN.md §7)
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 200ms ease-out',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(74, 108, 247, 0.10)',
      },
    },
  },
  plugins: [],
};
