import { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Money Limiter',
    short_name: 'Money Limiter',
    description: 'A premium income and expense limiter with multi-device sync.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#06121d',
    theme_color: '#08d7e5',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
