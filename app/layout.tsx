import { Analytics } from '@vercel/analytics/next';
import './globals.css'
import './site.css'
import { seoMeta, jsonLd } from '@/data/seo'

/* The favicon and iOS icon are app/icon.tsx and app/apple-icon.tsx, cut
   from the profile photo; Next adds their <link> tags itself. */
export const metadata = seoMeta.home

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        </head>
      
      <body className="paper">
        <Analytics />
        
        {children}
      </body>
    </html>
  )
}
