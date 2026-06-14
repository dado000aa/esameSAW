import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // Aggiorna automaticamente il service worker quando ci sono modifiche
      registerType: 'autoUpdate', 
      
      // Configurazione del Web App Manifest
      manifest: {
        id: '/',
        name: 'Svuota Frigo - Ricette Intelligenti',
        short_name: 'SvuotaFrigo',
        description: 'Trova ricette basate sugli ingredienti che hai in casa',
        theme_color: '#E64A19',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: 'icon/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'icon/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },

      // Configurazione Workbox per il caching e l'offline
      workbox: {
        // File statici da salvare subito (App Shell) per l'avvio istantaneo
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'], 
        
        // Pagina di fallback da mostrare quando l'utente è offline
        navigateFallback: '/offline.html', 

        // Strategie di caching per dati dinamici (API delle ricette)
        runtimeCaching: [
          {
            // Intercetta le chiamate alle API esterne
            urlPattern: ({ url }) => url.hostname.includes('spoonacular.com') || url.pathname.startsWith('/api'), 
            // prova la rete, se fallisce usa la cache
            handler: 'NetworkFirst', 
            options: {
              cacheName: 'api-recipes-cache',
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    })
  ]
})
