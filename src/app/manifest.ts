import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Prospera AI | Smart Expense Planner',
    short_name: 'Prospera',
    description: 'A modern, premium-quality personal finance and smart budget planner.',
    start_url: '/',
    display: 'standalone',
    background_color: '#090a0f',
    theme_color: '#818CF8',
    icons: [
      {
        src: 'https://picsum.photos/seed/smart-finance-logo/192/192',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: 'https://picsum.photos/seed/smart-finance-logo/512/512',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
