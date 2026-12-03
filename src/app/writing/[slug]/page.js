import './post.css'

import Markdown from 'markdown-to-jsx'
import { notFound } from 'next/navigation'

import { ArticleFigure } from '@/components/article-figure'
import { ArticleToc } from '@/components/article-toc'
import { BiasVarianceEquation, BiasVarianceTradeoff } from '@/components/bias-variance-visuals'
import { FloatingHeader } from '@/components/floating-header'
import { JsonLd } from '@/components/json-ld'
import { Pre } from '@/components/mdx/pre'
import { PostNavigation } from '@/components/post-navigation'
import { ScrollArea } from '@/components/scroll-area'
import { ScrollProgress } from '@/components/scroll-progress'
import { ShareButton, SharePost } from '@/components/share-post'
import { getAllPosts, getAllPostSlugs, getPostBySlug } from '@/lib/markdown'
import { pageMetadata, PERSON_ID, personJsonLd, SITE_URL } from '@/lib/seo'
import { getDateTimeFormat, getSortedPosts } from '@/lib/utils'

// Posts are markdown files in the repo, so generateStaticParams below already
// enumerates every slug that can exist. Without this, an unknown slug renders
// on demand and the notFound() result gets cached as a prerender, which serves
// the not-found page with a 200 — a soft 404 crawlers will index.
export const dynamicParams = false

export async function generateStaticParams() {
  const allPosts = getAllPostSlugs()
  return allPosts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    return { title: 'Post Not Found' }
  }

  const path = `/writing/${post.slug}`

  return pageMetadata({
    title: post.title,
    description: post.description || post.title,
    path,
    openGraph: {
      type: 'article',
      publishedTime: new Date(post.date).toISOString(),
      authors: [SITE_URL],
      images: [{ url: `${path}/og.png`, width: 1200, height: 630, alt: post.title }]
    }
  })
}

function postJsonLd(post) {
  const url = `${SITE_URL}/writing/${post.slug}`
  const wordCount = (post.content ?? '').trim().split(/\s+/).filter(Boolean).length

  return {
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: post.title,
        description: post.description || post.title,
        url,
        mainEntityOfPage: url,
        image: `${url}/og.png`,
        datePublished: new Date(post.date).toISOString(),
        ...(post.updated && { dateModified: new Date(post.updated).toISOString() }),
        wordCount,
        inLanguage: 'en',
        author: personJsonLd,
        publisher: { '@id': PERSON_ID }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Writing', item: `${SITE_URL}/writing` },
          { '@type': 'ListItem', position: 3, name: post.title, item: url }
        ]
      }
    ]
  }
}

// Custom H2 component to add click-to-copy anchor links
const CustomH2 = ({ children, ...props }) => {
  const text = Array.isArray(children)
    ? children.map((c) => (typeof c === 'string' ? c : c?.props?.children || '')).join('')
    : typeof children === 'string'
      ? children
      : ''

  const id = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

  return (
    <h2 {...props} id={id}>
      <a
        href={`#${id}`}
        className="section-link group/heading inline-flex items-center gap-1.5 no-underline hover:no-underline"
      >
        <span>{children}</span>
        <span className="heading-anchor text-sm font-normal text-zinc-400 opacity-0 transition-opacity select-none group-hover/heading:opacity-100">
          #
        </span>
      </a>
    </h2>
  )
}

// Custom H3 component to add click-to-copy anchor links
const CustomH3 = ({ children, ...props }) => {
  const text = Array.isArray(children)
    ? children.map((c) => (typeof c === 'string' ? c : c?.props?.children || '')).join('')
    : typeof children === 'string'
      ? children
      : ''

  const id = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

  return (
    <h3 {...props} id={id}>
      <a
        href={`#${id}`}
        className="section-link group/heading inline-flex items-center gap-1.5 no-underline hover:no-underline"
      >
        <span>{children}</span>
        <span className="heading-anchor text-sm font-normal text-zinc-400 opacity-0 transition-opacity select-none group-hover/heading:opacity-100">
          #
        </span>
      </a>
    </h3>
  )
}

export default async function WritingSlug({ params }) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  const dateString = getDateTimeFormat(post.date)

  // Newest first, so the next index is the older post.
  const posts = getSortedPosts(getAllPosts())
  const index = posts.findIndex((item) => item.slug === post.slug)
  const toLink = (item) => item && { slug: item.slug, title: item.title }
  const newer = toLink(posts[index - 1])
  const older = toLink(posts[index + 1])
  // The page header already renders the title; keep the source Markdown intact.
  const content = post.content.replace(/^\s*# ([^\n]+)\r?\n/, (heading, title) =>
    title.trim() === post.title.trim() ? '' : heading
  )

  // 1. Calculate reading time & word count
  const wordCount = post.content.split(/\s+/).filter(Boolean).length
  const readingTime = Math.ceil(wordCount / 200)

  // 2. Parse H2 headings for dynamic Table of Contents
  const headings = []
  const lines = post.content.split('\n')
  let inCodeBlock = false
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock
      continue
    }
    if (!inCodeBlock && line.startsWith('## ')) {
      const text = line.replace('## ', '').trim()
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
      headings.push({ text, id })
    }
  }

  return (
    <ScrollArea className="min-w-0 bg-white text-zinc-950" useScrollAreaId>
      <JsonLd data={postJsonLd(post)} />
      <ScrollProgress />
      <FloatingHeader scrollTitle={post.title} goBackLink="/writing" backLabel="Writing" />
      <div className="content-wrapper lg:pt-12">
        {/* Double-column grid for reading layout & side content */}
        <div className="mx-auto flex max-w-[70rem] items-start justify-center gap-12">
          {/* Left Main Article Content */}
          <div className="w-full max-w-[46rem] min-w-0 flex-1">
            <header className="mb-10">
              <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[0.7rem] leading-5 tracking-[0.14em] text-zinc-400 uppercase">
                <time dateTime={post.date}>{dateString}</time>
                <span aria-hidden="true" className="text-zinc-200">
                  /
                </span>
                <span>Priyanshu Singh</span>
                <span aria-hidden="true">·</span>
                <span>{readingTime} min read</span>
                <ShareButton slug={post.slug} title={post.title} className="ml-auto" />
              </div>
              <h1
                id="writing-post-title"
                className="text-[2.25rem] leading-[1.1] font-semibold tracking-[-0.03em] text-zinc-900 sm:text-4xl lg:text-5xl"
              >
                {post.title}
              </h1>
              {post.description && (
                <p className="mt-5 mb-0 text-base leading-relaxed font-normal text-zinc-500 md:text-lg">
                  {post.description}
                </p>
              )}
            </header>

            <article className="blog-post" aria-labelledby="writing-post-title">
              <Markdown
                className="blog-content"
                options={{
                  wrapper: 'div',
                  forceWrapper: true,
                  overrides: {
                    ArticleFigure,
                    BiasVarianceEquation,
                    BiasVarianceTradeoff,
                    pre: Pre,
                    h2: CustomH2,
                    h3: CustomH3
                  }
                }}
              >
                {content}
              </Markdown>
            </article>

            <footer className="mt-16 space-y-8 border-t border-zinc-100 pt-8">
              <SharePost slug={post.slug} title={post.title} />
              <PostNavigation older={older} newer={newer} />
            </footer>
          </div>

          {/* Keep the reading outline alongside the article without a second metadata panel. */}
          {headings.length > 0 && (
            <aside className="sticky top-24 hidden max-h-[calc(100dvh-8rem)] w-48 shrink-0 overflow-y-auto min-[1900px]:block">
              <ArticleToc headings={headings} />
            </aside>
          )}
        </div>
      </div>
    </ScrollArea>
  )
}
