/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#FFD700', // Gold/Yellow - same for light and dark
          light: '#FFD700',
          dark: '#FFD700',
          text: '#000000', // Black text on primary background
        },
        accent: {
          DEFAULT: '#0a9396', // Teal for light mode, yellow for dark
          light: '#0a9396', // Teal - better visibility in light mode
          dark: '#FFEA00', // Bright Yellow for dark mode
          text: '#000000', // Black text on accent background
        },
        surface: {
          light: '#ffffff', // White for light mode
          dark: '#1e293b', // Keep existing dark surface
        },
        background: {
          light: '#F8FAFC', // Off-White
          dark: '#121212', // Near Black
        },
        text_primary: {
          light: '#1A1A1A', // Deep Charcoal
          dark: '#FFFFFF', // Pure White
        },
        text_secondary: {
          light: '#64748b', // Keep existing for secondary text
          dark: '#94a3b8', // Keep existing for secondary text
        },
        border: {
          light: '#e2e8f0', // Keep existing borders
          dark: '#334155', // Keep existing borders
        },
        danger: '#dc2626', // Keep existing danger color
        success: '#10b981', // Keep existing success color
      },
      boxShadow: {
        'lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
        'fade-in-up': 'fade-in-up 0.3s ease-out',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [
    function({ addUtilities }) {
      const newUtilities = {
        '.scrollbar-hide': {
          /* IE and Edge */
          '-ms-overflow-style': 'none',
          /* Firefox */
          'scrollbar-width': 'none',
          /* Safari and Chrome */
          '&::-webkit-scrollbar': {
            display: 'none'
          }
        }
      }
      addUtilities(newUtilities)
    }
  ],
}
