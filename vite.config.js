import { resolve } from 'path'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    modulePreload: false,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        events: resolve(__dirname, 'pages/events.html'),
        lineup: resolve(__dirname, 'pages/lineup.html'),
        shop: resolve(__dirname, 'pages/shop.html'),
        gallery: resolve(__dirname, 'pages/gallery.html'),
        about: resolve(__dirname, 'pages/about.html'),
        contact: resolve(__dirname, 'pages/contact.html'),
      },
    },
  },
})
