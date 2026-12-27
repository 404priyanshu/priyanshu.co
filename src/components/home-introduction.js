import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { CopyEmail } from '@/components/copy-email'
import { HoverPreview } from '@/components/hover-preview'
import { CONTACT_EMAIL, CONTACT_MAILTO, PROFILES } from '@/lib/constants'
import { cn } from '@/lib/utils'

const SKILLS = [
  { area: 'AI applications', tools: ['RAG', 'Hybrid search', 'LangGraph agents', 'Voice AI'] },
  { area: 'Model engineering', tools: ['QLoRA fine-tuning', 'LLM evaluation', 'Inference with vLLM'] },
  { area: 'Frontend', tools: ['TypeScript', 'JavaScript', 'React', 'Next.js', 'Tailwind CSS'] },
  { area: 'Backend', tools: ['Python', 'FastAPI', 'Node.js', 'NestJS'] },
  { area: 'Databases', tools: ['SQL', 'PostgreSQL', 'pgvector', 'Redis', 'MongoDB'] },
  { area: 'Infrastructure', tools: ['AWS', 'Docker', 'Terraform', 'GitHub Actions'] }
]

// A section opens with a small numbered label over a hairline, like the index of a
// notebook. `action` sits at the right end of the line.
export function SectionHeading({ id, index, action, children }) {
  return (
    <div className="border-zinc-150 mb-1 flex items-baseline justify-between border-b pb-2.5">
      <h2
        id={id}
        className="mb-0 flex items-baseline gap-2.5 font-mono text-[11px] font-medium tracking-widest text-zinc-600 uppercase"
      >
        <span className="text-zinc-300 tabular-nums">{index}</span>
        {children}
      </h2>
      {action}
    </div>
  )
}

export function SectionLink({ href, children }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1 text-[13px] font-medium text-zinc-700 underline decoration-transparent underline-offset-4 transition-colors duration-200 hover:text-zinc-950 hover:decoration-zinc-400 focus-visible:decoration-current"
    >
      {children}
      <ArrowRight
        size={14}
        className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1"
        aria-hidden="true"
      />
    </Link>
  )
}

function TextLink({ href, children }) {
  const isExternal = href.startsWith('http')
  return (
    <HoverPreview
      preview={children}
      href={href}
      {...(isExternal && { target: '_blank', rel: 'noopener noreferrer' })}
      className="decoration-zinc-350 font-medium text-zinc-900 underline underline-offset-4 transition-colors duration-200 hover:decoration-zinc-900"
    >
      {children}
    </HoverPreview>
  )
}

// The one flourish: a single tapered pen stroke under the name that sweeps in once,
// matching the pink of the "New" badge (see .pen-underline in globals.css). Decorative.
function PenUnderline({ children }) {
  return (
    <span className="pen-underline">
      {children}
      <svg viewBox="0 0 200 14" fill="none" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M2 9.8C52 5.4 128 4.4 198 6.4C198.6 6.6 198.4 7.2 197.5 7.2C130 6.8 56 8.2 3.2 11.1C1.8 11.3 1.1 10.2 2 9.8Z" />
      </svg>
    </span>
  )
}

function OpenToWork() {
  return (
    <a
      href="#contact"
      className="inline-flex items-center gap-2 font-mono text-[11px] tracking-widest text-zinc-600 uppercase hover:text-zinc-900"
    >
      <span className="relative flex size-1.5" aria-hidden="true">
        <span className="absolute inline-flex size-full rounded-full bg-emerald-400 opacity-40 motion-safe:animate-[ping_3s_ease-out_infinite]" />
        <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
      </span>
      Open to work
    </a>
  )
}

export function HomeIntroduction() {
  return (
    <section aria-labelledby="intro-heading" className="flex flex-col items-start gap-5">
      <div className="flex items-center gap-3">
        {/* The sidebar shows the photo on desktop; phones have no sidebar. */}
        <Image
          src="/assets/me.jpg"
          alt=""
          width={40}
          height={40}
          className="size-10 rounded-full border border-black/10 object-cover shadow-[0_0_0_2px_white,0_1px_4px_rgb(0_0_0/0.15)] motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-105 lg:hidden"
        />
        <OpenToWork />
      </div>

      <h1 id="intro-heading" className="mb-0">
        Hello, I&apos;m <PenUnderline>Priyanshu</PenUnderline>.
      </h1>

      <div className="flex flex-col gap-3 text-[15px] leading-[1.75] text-pretty text-zinc-600">
        <p className="mb-0">
          I built <TextLink href="https://pukaar.priyanshu.co/">Pukaar</TextLink> to make the phone calls you keep
          putting off and <TextLink href="https://callaaya.fun">CallAaya</TextLink> to sift through 22,000 job listings
          so you don&apos;t have to.
        </p>
        <p className="mb-0">
          I&apos;m a <span className="text-zinc-900">full-stack AI engineer</span> in Greater Noida, finishing my M.Tech
          at Bennett University. I build AI products end to end, from interfaces and APIs to evals and fine-tuned
          models.
        </p>
      </div>

      <SectionLink href="/projects">See what I&apos;ve built</SectionLink>
    </section>
  )
}

export function HomeSkills() {
  return (
    <section aria-labelledby="skills-heading">
      <SectionHeading id="skills-heading" index="02">
        Skills
      </SectionHeading>
      <dl className="mb-0 divide-y divide-zinc-100 text-sm">
        {SKILLS.map((skill) => (
          <div key={skill.area} className="grid gap-1 py-3.5 md:grid-cols-[10rem_1fr] md:gap-4">
            <dt className="text-zinc-500">{skill.area}</dt>
            <dd className="m-0 text-zinc-900">{skill.tools.join(' · ')}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function ContactLink({ href, children, primary }) {
  const isEmail = href.startsWith('mailto:')
  return (
    <a
      href={href}
      {...(!isEmail && { target: '_blank', rel: 'noopener noreferrer' })}
      className={cn(
        'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors',
        primary
          ? 'bg-zinc-900 text-white hover:bg-zinc-700'
          : 'border-zinc-150 border bg-white text-zinc-700 shadow-xs hover:border-zinc-300 hover:text-zinc-900'
      )}
    >
      {children}
      {!isEmail && (
        <span className="text-[10px] font-normal text-zinc-400 select-none" aria-hidden="true">
          ↗
        </span>
      )}
    </a>
  )
}

// The closing section: the same ask as the intro, for whoever reads to the end.
export function HomeClosing() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-24">
      <SectionHeading id="contact-heading" index="03">
        Contact
      </SectionHeading>
      <div className="flex flex-col items-start gap-4 pt-3">
        <p className="mb-0 max-w-[62ch] text-[15px] leading-[1.75] text-zinc-600">
          <span className="text-zinc-900">Let&apos;s work together.</span> I&apos;m open to AI engineer and full-stack
          internships now, and full-time roles from Jul 2027. Greater Noida / Delhi NCR, open to Bengaluru and remote.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <ContactLink href={CONTACT_MAILTO} primary>
            Get in touch
          </ContactLink>
          <ContactLink href={PROFILES.linkedin.url}>LinkedIn</ContactLink>
          <ContactLink href={PROFILES.github.url}>GitHub</ContactLink>
          <CopyEmail email={CONTACT_EMAIL} className="ml-1 text-zinc-500" />
        </div>
      </div>
    </section>
  )
}
