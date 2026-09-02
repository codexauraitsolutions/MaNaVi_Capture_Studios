/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        gold:       '#F5A623',
        'gold-deep':'#C8861A',
        blue:       '#1A5FA8',
        'blue-deep':'#0D3D70',
        silver:     '#8A9BAB',
        dark:       '#0A0A0A',
        charcoal:   '#1C1C1C',
        cream:      '#FAF8F4',
      },
      fontFamily: {
        cormorant: ['var(--font-cormorant)', 'Georgia', 'serif'],
        bebas:     ['var(--font-bebas)', 'Impact', 'sans-serif'],
        jost:      ['var(--font-jost)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
