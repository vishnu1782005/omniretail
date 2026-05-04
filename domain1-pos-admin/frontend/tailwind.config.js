export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#1d3557', light: '#e8edf4', dark: '#162840' },
        danger:  { DEFAULT: '#e63946', light: '#fdecea' },
        success: { DEFAULT: '#2d6a4f', light: '#e8f5ee' },
        warning: { DEFAULT: '#e07b00', light: '#fef3e2' },
      },
      fontFamily: { sans: ['Plus Jakarta Sans', 'sans-serif'], mono: ['Fira Code', 'monospace'] }
    }
  },
  plugins: []
};
