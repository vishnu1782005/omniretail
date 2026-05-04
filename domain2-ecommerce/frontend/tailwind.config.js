export default {
  content: ['./index.html','./src/**/*.{js,jsx}'],
  theme: { extend: { colors: {
    brand: { DEFAULT:'#0f4c35', light:'#e6f4ef', dark:'#083322' },
    accent: { DEFAULT:'#f59e0b', light:'#fffbeb' },
    danger: { DEFAULT:'#ef4444', light:'#fef2f2' },
  }, fontFamily: { sans:['Plus Jakarta Sans','sans-serif'], mono:['Fira Code','monospace'] } } },
  plugins: []
};
