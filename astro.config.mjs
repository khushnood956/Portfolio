import { defineConfig } from 'astro/config'
export default defineConfig({
  site: 'https://khushnood956.github.io',
  base: '/Portfolio/',
  trailingSlash: 'always',
  output: 'static',
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
})
