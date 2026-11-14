/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        espresso: {
          DEFAULT: '#1A0B02',
          deep: '#120701',
          light: '#2B160A',
        },
        caramel: {
          DEFAULT: '#8C4A23',
          light: '#A85F32',
        },
        latte: {
          DEFAULT: '#F2E3D5',
          dim: '#D8C3AE',
        },
        gold: {
          DEFAULT: '#D4AF37',
          soft: '#E8C874',
          dim: '#9C7F3B',
        },
        whatsapp: '#25D366',
      },
      fontFamily: {
        display: ['Cairo', 'sans-serif'],
        body: ['Tajawal', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(212,175,55,0.45)',
        whatsapp: '0 0 30px -4px rgba(37,211,102,0.55)',
      },
      backgroundImage: {
        'espresso-fade':
          'linear-gradient(180deg, #1A0B02 0%, #2B160A 45%, #8C4A23 100%)',
        'gold-text': 'linear-gradient(90deg, #E8C874 0%, #D4AF37 50%, #9C7F3B 100%)',
      },
    },
  },
  plugins: [],
}
