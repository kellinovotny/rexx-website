import type { Metadata } from 'next'
import { Manrope, Gabarito, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const manrope = Manrope({
  subsets: ["latin"],
  variable: '--font-manrope',
})

// Display face, matching the app: RexxFont.swift uses Gabarito for the lines that
// carry Rexx's voice (Home greeting, capture prompt) and Manrope for everything else.
const gabarito = Gabarito({
  subsets: ["latin"],
  weight: ["500", "800"],
  variable: '--font-gabarito',
})

// globals.css already points --font-mono at 'Geist Mono' but it was never loaded.
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: '--font-geist-mono',
})

const SITE_URL = 'https://therexxapp.com'
const SITE_TITLE = 'Rexx - Never Forget a Recommendation'
const SITE_DESCRIPTION =
  'Books, movies, restaurants, music, and more. From the people you trust. People over algorithms.'
// Relative path resolves against metadataBase below, so link previews get an absolute URL.
const SITE_OG_IMAGE = '/og.png'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: 'Rexx',
    locale: 'en_US',
    type: 'website',
    images: [{ url: SITE_OG_IMAGE, width: 1200, height: 630, alt: SITE_TITLE }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [SITE_OG_IMAGE],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${gabarito.variable} ${geistMono.variable} font-sans antialiased`} suppressHydrationWarning>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
