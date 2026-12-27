import Link from 'next/link'

import { NavigationLink } from '@/components/navigation-link'
import { LINKS, PROFILES } from '@/lib/constants'

export const MenuContent = () => (
  <div className="flex w-full flex-col text-sm">
    <div className="flex flex-col gap-4">
      <Link href="/" className="link-card group/avatar inline-flex items-center gap-2 p-2">
        <img
          src="/assets/me.jpg"
          alt="Priyanshu Singh"
          width={40}
          height={40}
          loading="lazy"
          className="rounded-full border border-black/10 shadow-xs motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover/avatar:scale-105"
          // eslint-disable-next-line react/no-unknown-property
          nopin="nopin"
        />
        <div className="flex flex-col">
          <span className="font-semibold tracking-tight">Priyanshu Singh</span>
          <span className="text-gray-600">Software Engineer</span>
        </div>
      </Link>
      <div className="flex flex-col gap-1" data-hint-anchor="nav">
        {LINKS.map((link, linkIndex) => (
          <NavigationLink
            key={link.href}
            href={link.href}
            label={link.label}
            icon={link.icon}
            shortcutNumber={linkIndex + 1}
          />
        ))}
      </div>
    </div>
    <hr />
    <div className="flex flex-col gap-2 text-sm">
      <span className="px-2 text-xs leading-relaxed font-medium text-gray-600">Online</span>
      <div className="flex flex-col gap-1">
        {Object.values(PROFILES).map((profile) => (
          <NavigationLink key={profile.url} href={profile.url} label={profile.title} icon={profile.icon} />
        ))}
      </div>
    </div>
  </div>
)
