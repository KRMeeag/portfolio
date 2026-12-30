import { ExternalLink } from '@/components/external-link';
import { Icon } from '@/components/icon/icon';
import type { Project } from '@/lib/content';

type Props = { project: Pick<Project, 'title' | 'links'>; className?: string };

export function CodeLinks({ project: { title, links }, className = '' }: Props) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {links.map(({ label, url }) => (
        <li key={url}>
          <ExternalLink
            href={url}
            className="flex min-h-12 items-center gap-2.25 rounded-full border-2 pr-4.5 pl-3.5 text-base font-bold transition-colors hover:bg-[color-mix(in_srgb,currentcolor_13%,transparent)]"
          >
            <Icon name="github" />
            {label}
            <span className="sr-only">, {title}</span>
          </ExternalLink>
        </li>
      ))}
    </ul>
  );
}
