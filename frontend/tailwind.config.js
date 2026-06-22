/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F5F4F0',
        card: '#FFFFFF',
        border: '#E8E7E3',
        primary: {
          DEFAULT: '#534AB7',
          light: '#EAE8F9',
          dark: '#3E3589',
        },
        success: {
          DEFAULT: '#1D9E75',
          light: '#E6F7F1',
        },
        warning: {
          DEFAULT: '#BA7517',
          light: '#FEF3E2',
        },
        danger: {
          DEFAULT: '#E24B4A',
          light: '#FEE8E8',
        },
        text: {
          primary: '#1a1a1a',
          secondary: '#888888',
          muted: '#AAAAAA',
        },
        // Colores de estados
        estado: {
          brief: '#7C5C3E',
          disenio: '#2563EB',
          validacion: '#E24B4A',
          validado: '#EA580C',
          publicado: '#1D9E75',
          finalizado: '#888888',
          standby: '#6B7280',
          valBrief: '#BA7517',
        },
      },
      borderRadius: {
        card: '12px',
        badge: '6px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.06)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.10)',
        modal: '0 8px 40px rgba(0,0,0,0.14)',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      transitionDuration: {
        DEFAULT: '150ms',
      },
    },
  },
  plugins: [],
}
