/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F7F7',
        ink: '#3C3C3C',
        line: '#E5E5E5',
        grass: { DEFAULT: '#58CC02', dark: '#46A302', soft: '#E8F8D8' },
        sky: { DEFAULT: '#1CB0F6', dark: '#1899D6', soft: '#DDF4FF' },
        amber: { DEFAULT: '#FFC800', dark: '#E5A500', soft: '#FFF4CC' },
        sun: { DEFAULT: '#FFC800', dark: '#E5B400', soft: '#FFF4CC' },
        purple: { DEFAULT: '#CE82FF', dark: '#A568CC', soft: '#F6EEFF' },
        coral: { DEFAULT: '#FF4B4B', dark: '#EA2B2B', soft: '#FFDFE0' },
      },
      fontFamily: {
        sans: [
          'Nunito',
          'Baloo 2',
          'ui-rounded',
          '"SF Pro Rounded"',
          'system-ui',
          '"PingFang SC"',
          '"Microsoft YaHei"',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 2px 0 0 #E5E5E5',
      },
    },
  },
  plugins: [],
}
