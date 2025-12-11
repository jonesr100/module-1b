import fs from 'fs';

const tailwindConfig = `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}`;

const postcssConfig = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`;

fs.writeFileSync('tailwind.config.js', tailwindConfig);
console.log('✅ Created tailwind.config.js');

fs.writeFileSync('postcss.config.js', postcssConfig);
console.log('✅ Created postcss.config.js');