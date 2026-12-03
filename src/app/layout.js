import '@/globals.css'

import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
// eslint-disable-next-line import/named
import { GeistMono, GeistSans } from 'geist/font'

import { sharedMetadata } from '@/app/shared-metadata'
import { CommandPalette } from '@/components/command-palette'
import { MenuContent } from '@/components/menu-content'
import { OnboardingHints } from '@/components/onboarding-hints'
import { SideMenu } from '@/components/side-menu'
import { TailwindIndicator } from '@/components/tailwind-indicator'
import { PROFILES } from '@/lib/constants'
import { rssAlternates } from '@/lib/seo'

export const fetchCache = 'default-cache'

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-scroll-behavior="smooth"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        {/* Inline visited tracker to optimize navigation transitions */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (sessionStorage.getItem('pv_visited')) {
                  document.documentElement.classList.add('visited');
                } else {
                  sessionStorage.setItem('pv_visited', 'true');
                }
              } catch (e) {}
            `
          }}
        />
        {/* eslint-disable-next-line react/no-unknown-property */}
        <main vaul-drawer-wrapper="" className="min-h-screen">
          <div className="lg:flex">
            <SideMenu className="relative hidden lg:flex">
              <MenuContent />
            </SideMenu>
            <div className="flex flex-1">{children}</div>
          </div>
        </main>
        <CommandPalette />
        <OnboardingHints />
        <TailwindIndicator />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}

export const metadata = {
  metadataBase: new URL('https://priyanshu.co'),
  robots: {
    index: true,
    follow: true
  },
  title: {
    default: sharedMetadata.title,
    template: `%s — ${sharedMetadata.title}`
  },
  description: sharedMetadata.description,
  keywords: ['Priyanshu Singh', 'Priyanshu', 'priyanshu co', 'priyanshu.co'],
  openGraph: {
    title: {
      default: sharedMetadata.title,
      template: `%s — ${sharedMetadata.title}`
    },
    description: sharedMetadata.description,
    alt: sharedMetadata.title,
    type: 'website',
    url: 'https://priyanshu.co',
    siteName: sharedMetadata.title,
    locale: 'en_IN'
  },
  // No canonical here: every page inherits this object, so a root canonical would
  // mark each page as a copy of the home page. Pages set their own with pageMetadata().
  alternates: rssAlternates,
  twitter: {
    card: 'summary_large_image',
    site: `@${PROFILES.twitter.username}`,
    creator: `@${PROFILES.twitter.username}`
  },
  // Google Search Console ownership, as a backup to public/google74f57d79d5206299.html.
  // Keep both: removing every method makes Search Console drop the verification.
  verification: {
    google: '4hG-JNk9CJBSqUPRWONPXG5RqiL_2nXwvDpOoz7HRTA'
  },
  other: {
    pinterest: 'nopin'
  }
}

export const viewport = {
  themeColor: '#f2f2ef',
  colorScheme: 'only light',
  width: 'device-width',
  initialScale: 1
}
