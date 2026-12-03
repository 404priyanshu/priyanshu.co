'use client'

import { ArrowLeftIcon, RadioIcon } from 'lucide-react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { memo, useEffect, useMemo, useState } from 'react'
import Balancer from 'react-wrap-balancer'

import { LoadingSpinner } from '@/components/loading-spinner'
import { Button } from '@/components/ui/button'

const MobileDrawer = dynamic(() => import('@/components/mobile-drawer').then((mod) => mod.MobileDrawer), {
  ssr: false
})
const SubmitBookmarkDrawer = dynamic(
  () => import('@/components/submit-bookmark/drawer').then((mod) => mod.SubmitBookmarkDrawer),
  {
    loading: () => <LoadingSpinner />,
    ssr: false
  }
)
import { MOBILE_SCROLL_THRESHOLD, SCROLL_AREA_ID } from '@/lib/constants'

export const FloatingHeader = memo(
  ({ scrollTitle, title, goBackLink, backLabel, bookmarks, currentBookmark, children }) => {
    const [transformValues, setTransformValues] = useState({ translateY: 0, opacity: scrollTitle ? 0 : 1 })
    const pathname = usePathname()
    const isWritingIndexPage = pathname === '/writing'
    const isWritingPath = pathname.startsWith('/writing')
    const isBookmarksIndexPage = pathname === '/bookmarks'
    const isBookmarkPath = pathname.startsWith('/bookmarks')

    const memoizedMobileDrawer = useMemo(() => <MobileDrawer />, [])

    useEffect(() => {
      if (!scrollTitle) return

      const scrollAreaElem = document.querySelector(`#${SCROLL_AREA_ID}`)
      if (!scrollAreaElem) return

      const desktopQuery = window.matchMedia('(min-width: 1024px)')

      const onScroll = (e) => {
        if (desktopQuery.matches) return

        const scrollY = e.target.scrollTop
        const translateY = Math.max(100 - scrollY, 0)
        const rawOpacity =
          scrollY <= 0
            ? 0
            : (scrollY - MOBILE_SCROLL_THRESHOLD * (MOBILE_SCROLL_THRESHOLD / (scrollY ** 2 / 100))) / 100
        const opacity = Math.round(Math.min(Math.max(rawOpacity, 0), 1) * 100) / 100

        setTransformValues((prev) =>
          prev.translateY === translateY && prev.opacity === opacity ? prev : { translateY, opacity }
        )
      }

      scrollAreaElem.addEventListener('scroll', onScroll, { passive: true })
      return () => scrollAreaElem.removeEventListener('scroll', onScroll)
    }, [scrollTitle])

    const memoizedSubmitBookmarkDrawer = useMemo(
      () => <SubmitBookmarkDrawer bookmarks={bookmarks} currentBookmark={currentBookmark} />,
      [bookmarks, currentBookmark]
    )

    const memoizedBalancer = useMemo(
      () => (
        <Balancer ratio={0.35}>
          <span className="line-clamp-2 font-semibold tracking-tight">{title}</span>
        </Balancer>
      ),
      [title]
    )

    return (
      <header className="bg-canvas sticky inset-x-0 top-0 z-10 mx-auto flex h-12 w-full shrink-0 items-center overflow-hidden border-b text-sm font-medium lg:hidden">
        <div className="flex size-full items-center px-3">
          <div className="flex w-full items-center justify-between gap-2">
            <div className="flex flex-1 items-center gap-1">
              {goBackLink ? (
                <Button variant="ghost" size={backLabel ? 'sm' : 'icon'} className="shrink-0 gap-2" asChild>
                  <Link href={goBackLink} title="Go back">
                    <ArrowLeftIcon size={16} />
                    {backLabel && <span>{backLabel}</span>}
                  </Link>
                </Button>
              ) : (
                memoizedMobileDrawer
              )}
              <div className="flex flex-1 items-center justify-between">
                {scrollTitle && (
                  <span
                    className="line-clamp-2 font-semibold tracking-tight"
                    style={{
                      transform: `translateY(${transformValues.translateY}%)`,
                      opacity: transformValues.opacity
                    }}
                  >
                    {scrollTitle}
                  </span>
                )}
                {title && memoizedBalancer}
                <div className="flex items-center gap-2">
                  {(isWritingIndexPage || isBookmarksIndexPage) && (
                    <Button variant="outline" size="xs" asChild>
                      <a
                        href={isWritingIndexPage ? '/writing.xml' : '/bookmarks.xml'}
                        title="RSS feed"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <RadioIcon size={16} className="mr-2" />
                        RSS feed
                      </a>
                    </Button>
                  )}
                  {isBookmarkPath && memoizedSubmitBookmarkDrawer}
                </div>
              </div>
            </div>
            {/* This is a hack to show writing views with framer motion reveal effect */}
            {scrollTitle && isWritingPath && <div className="flex min-w-[50px] justify-end">{children}</div>}
          </div>
        </div>
      </header>
    )
  }
)
FloatingHeader.displayName = 'FloatingHeader'
