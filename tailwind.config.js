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
        // Ocean Color Palette
        'rich_black': { 
          DEFAULT: '#001219', 
          100: '#000405', 
          200: '#00070a', 
          300: '#000b0f', 
          400: '#000f14', 
          500: '#001219', 
          600: '#00587a', 
          700: '#009ddb', 
          800: '#3dc8ff', 
          900: '#9ee4ff' 
        },
        'midnight_green': { 
          DEFAULT: '#005f73', 
          100: '#001417', 
          200: '#00272f', 
          300: '#003b46', 
          400: '#004e5e', 
          500: '#005f73', 
          600: '#00a3c4', 
          700: '#13d8ff', 
          800: '#62e5ff', 
          900: '#b0f2ff' 
        },
        'dark_cyan': { 
          DEFAULT: '#0a9396', 
          100: '#021d1e', 
          200: '#043b3b', 
          300: '#065859', 
          400: '#087577', 
          500: '#0a9396', 
          600: '#0ed3d7', 
          700: '#39eff2', 
          800: '#7bf4f7', 
          900: '#bdfafb' 
        },
        'tiffany_blue': { 
          DEFAULT: '#94d2bd', 
          100: '#153229', 
          200: '#2a6551', 
          300: '#3f977a', 
          400: '#61bd9e', 
          500: '#94d2bd', 
          600: '#a9dbca', 
          700: '#bee4d7', 
          800: '#d4ede5', 
          900: '#e9f6f2' 
        },
        'vanilla': { 
          DEFAULT: '#e9d8a6', 
          100: '#403410', 
          200: '#7f6720', 
          300: '#bf9b30', 
          400: '#d9bc66', 
          500: '#e9d8a6', 
          600: '#ede0b7', 
          700: '#f2e7c9', 
          800: '#f6efdb', 
          900: '#fbf7ed' 
        },
        'gamboge': { 
          DEFAULT: '#ee9b00', 
          100: '#301f00', 
          200: '#603e00', 
          300: '#905d00', 
          400: '#c07d00', 
          500: '#ee9b00', 
          600: '#ffb327', 
          700: '#ffc65d', 
          800: '#ffd993', 
          900: '#ffecc9' 
        },
        'alloy_orange': { 
          DEFAULT: '#ca6702', 
          100: '#281400', 
          200: '#512901', 
          300: '#793d01', 
          400: '#a25202', 
          500: '#ca6702', 
          600: '#fd850d', 
          700: '#fda349', 
          800: '#fec286', 
          900: '#fee0c2' 
        },
        'rust': { 
          DEFAULT: '#bb3e03', 
          100: '#250c01', 
          200: '#4a1801', 
          300: '#702402', 
          400: '#953102', 
          500: '#bb3e03', 
          600: '#f95104', 
          700: '#fc7c41', 
          800: '#fda880', 
          900: '#fed3c0' 
        },
        'rufous': { 
          DEFAULT: '#ae2012', 
          100: '#230604', 
          200: '#460d07', 
          300: '#69130b', 
          400: '#8c190f', 
          500: '#ae2012', 
          600: '#e72b1a', 
          700: '#ed6053', 
          800: '#f3958d', 
          900: '#f9cac6' 
        },
        'auburn': { 
          DEFAULT: '#9b2226', 
          100: '#1f0708', 
          200: '#3e0e0f', 
          300: '#5d1417', 
          400: '#7c1b1e', 
          500: '#9b2226', 
          600: '#cf2e33', 
          700: '#dc6165', 
          800: '#e89698', 
          900: '#f3cacc' 
        },
        
        // Semantic Color Mapping
        primary: {
          DEFAULT: '#0a9396', // dark_cyan
          hover: '#087577',
          light: '#39eff2',
          dark: '#065859',
        },
        secondary: {
          DEFAULT: '#005f73', // midnight_green
          hover: '#004e5e',
          light: '#13d8ff',
          dark: '#003b46',
        },
        accent: {
          DEFAULT: '#ee9b00', // gamboge
          hover: '#c07d00',
          light: '#ffc65d',
          dark: '#905d00',
        },
        highlight: {
          DEFAULT: '#94d2bd', // tiffany_blue
          hover: '#61bd9e',
          light: '#bee4d7',
          dark: '#3f977a',
        },
        warning: {
          DEFAULT: '#ca6702', // alloy_orange
          hover: '#a25202',
          light: '#fda349',
          dark: '#793d01',
        },
        danger: {
          DEFAULT: '#bb3e03', // rust
          hover: '#953102',
          light: '#fc7c41',
          dark: '#702402',
        },
        // Surface Colors
        surface: {
          light: '#ffffff',
          dark: '#001219', // rich_black
        },
        // Background Colors
        background: {
          light: '#fbf7ed', // vanilla.900
          dark: '#000405', // rich_black.100
        },
        // Text Colors
        text: {
          primary: {
            light: '#001219', // rich_black
            dark: '#e9f6f2', // tiffany_blue.900
          },
          secondary: {
            light: '#005f73', // midnight_green
            dark: '#94d2bd', // tiffany_blue
          },
        },
        // Border Colors
        border: {
          light: '#d4ede5', // tiffany_blue.800
          dark: '#003b46', // midnight_green.300
        },
      },
      // Ocean to Warm Gradient Backgrounds
      backgroundImage: {
        'ocean-gradient': 'linear-gradient(135deg, #001219 0%, #005f73 25%, #0a9396 50%, #94d2bd 75%, #e9d8a6 100%)',
        'ocean-gradient-dark': 'linear-gradient(135deg, #000405 0%, #001417 25%, #021d1e 50%, #153229 75%, #403410 100%)',
        'warm-gradient': 'linear-gradient(135deg, #e9d8a6 0%, #ee9b00 25%, #ca6702 50%, #bb3e03 75%, #ae2012 100%)',
        'warm-gradient-dark': 'linear-gradient(135deg, #403410 0%, #301f00 25%, #281400 50%, #250c01 75%, #230604 100%)',
        'ocean-hero': 'linear-gradient(135deg, #001219 0%, #005f73 20%, #0a9396 40%, #94d2bd 60%, #ee9b00 80%, #ca6702 100%)',
        'ocean-hero-dark': 'linear-gradient(135deg, #000405 0%, #001417 20%, #021d1e 40%, #153229 60%, #301f00 80%, #281400 100%)',
        'ocean-subtle': 'linear-gradient(135deg, #fbf7ed 0%, #e9f6f2 50%, #d4ede5 100%)',
        'ocean-subtle-dark': 'linear-gradient(135deg, #000405 0%, #00070a 50%, #000b0f 100%)',
        'teal-gradient': 'linear-gradient(135deg, #0a9396 0%, #94d2bd 100%)',
        'warm-accent': 'linear-gradient(135deg, #ee9b00 0%, #ca6702 100%)',
      },
    },
  },
  plugins: [],
}
