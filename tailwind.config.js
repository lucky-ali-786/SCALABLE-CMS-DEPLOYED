/** @type {import('tailwindcss').Config} */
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
        'serif-display': ['"Newsreader"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        obsidian: {
          DEFAULT: '#0A0A0C',
          surface: '#121216',
          hover: '#18181D',
          border: '#222228',
          borderHover: '#32323C',
        },
        paper: {
          DEFAULT: '#FAF9F6',
          surface: '#FFFFFF',
          ink: '#18181B',
          muted: '#52525B',
          border: '#E4E2DC',
        },
        terracotta: {
          DEFAULT: '#E85D3F',
          hover: '#F26D50',
        },
        signal: {
          DEFAULT: '#F5B800',
        },
      },
    },
  },
  plugins: [],
}