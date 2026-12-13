/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Figtree', 'system-ui', 'sans-serif'] },
      colors: {
        // Eversports Manager palette (case study brief, "Useful assets").
        // 50 = Brand Primary Light, 500/600 = Brand Primary, 700 = Brand Primary Dark.
        // 100 is not in the brief: a tint between Light and Primary for rings and selected fills.
        brand: { 50: '#e6f5f3', 100: '#c4e4df', 500: '#198073', 600: '#198073', 700: '#004349' },
        info: { 50: '#e4f1f8', 700: '#0b4a68' }, // Own addition: a blue that leans teal, for tips and other neutral info
        ink: { DEFAULT: '#141414', soft: '#434343', faint: '#727272' }, // Text primary / secondary / tertiary
        line: '#e0e0e0', // Border / divider
        canvas: '#f9fbfb', // Surface primary
      },
      boxShadow: {
        // Soft, wide, brand-tinted shadow like the Eversports Manager site header. Cast to the right.
        panel: '6px 0 24px rgba(0, 67, 73, 0.08)',
        // Cards on the canvas: shadow in Brand Primary Light (#E6F5F3).
        card: '0 4px 12px 0 #e6f5f3',
      },
    },
  },
  plugins: [],
}
