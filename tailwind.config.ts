import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  content: [
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './composables/**/*.{js,ts}',
    './plugins/**/*.{js,ts}',
    './app.vue'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'PingFang SC',
          'Hiragino Sans GB',
          'Noto Sans SC',
          'Microsoft YaHei',
          'sans-serif'
        ]
      },
      colors: {
        primary: {
          50: '#f5f7ff',
          100: '#e6ebff',
          200: '#c2ceff',
          300: '#9eaefc',
          400: '#7f8af5',
          500: '#5d63ec',
          600: '#463fd6',
          700: '#372fb0',
          800: '#26227d',
          900: '#18184d'
        }
      }
    }
  }
}
