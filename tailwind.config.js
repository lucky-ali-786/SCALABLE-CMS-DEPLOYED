export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        'serif-display': ['"Newsreader"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        obsidian: {
          DEFAULT: '#090A0D',
          surface: '#111216',
          hover: '#171920',
          well: '#0B0C10',
          border: 'rgba(255, 255, 255, 0.08)',
          borderHover: 'rgba(255, 255, 255, 0.14)',
        },
        paper: {
          DEFAULT: '#FAF9F6',
          surface: '#FFFFFF',
          ink: '#18181B',
          muted: '#52525B',
          border: '#E4E2DC',
        },
        terracotta: {
          DEFAULT: '#F25F4C',
          hover: '#FF715E',
        },
        signal: {
          DEFAULT: '#F5B800',
        },
      },
    },
  },
  plugins: [],
}