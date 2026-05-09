/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#07070F',
          secondary: '#0D0D1A',
          tertiary: '#13132A',
          card: '#10101F',
        },
        accent: {
          green: '#00D4AA',
          'green-dark': '#00A888',
          'green-light': '#33DDBB',
          purple: '#6C63FF',
          'purple-dark': '#5A52E0',
          blue: '#3B9EFF',
          orange: '#FF8C42',
        },
        border: {
          default: '#1A1A35',
          light: '#252545',
          glow: 'rgba(0, 212, 170, 0.2)',
        },
        text: {
          primary: '#EEEEF5',
          secondary: '#8B8FA8',
          dim: '#4A4E6A',
          green: '#00D4AA',
        },
        danger: '#FF4560',
        warning: '#FEB019',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'card-gradient': 'linear-gradient(135deg, #10101F 0%, #13132A 100%)',
        'green-gradient': 'linear-gradient(135deg, #00D4AA 0%, #00A888 100%)',
        'purple-gradient': 'linear-gradient(135deg, #6C63FF 0%, #5A52E0 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'pulse-green': 'pulseGreen 2.5s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'bounce-soft': 'bounceSoft 1s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(24px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(24px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        pulseGreen: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(0, 212, 170, 0.3)' },
          '50%': { boxShadow: '0 0 20px 8px rgba(0, 212, 170, 0.1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
      },
      boxShadow: {
        'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
        'green-glow': '0 0 20px rgba(0, 212, 170, 0.3)',
        'purple-glow': '0 0 20px rgba(108, 99, 255, 0.3)',
        'btn': '0 4px 16px rgba(0, 212, 170, 0.4)',
      },
    },
  },
  plugins: [],
}
