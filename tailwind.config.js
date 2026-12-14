/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Space Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        receipt: ['"Space Mono"', '"JetBrains Mono"', 'ui-monospace', 'Courier New', 'monospace'],
      },
      colors: {
        paper: '#FAF7F0',
        ink: '#18181B',
        backdrop: '#0E0F12',
      },
    },
  },
  plugins: [],
};
