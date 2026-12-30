import { buttonStyles } from '@/components/button/button-styles';
import { ExternalLink } from '@/components/external-link';
import { Icon } from '@/components/icon/icon';
import { ResumeLink } from '@/components/resume/resume-link';
import { contact, resume, site, skim } from '@/lib/content';

const wayStyles =
  'flex min-h-11 items-center gap-3 font-bold underline decoration-[1.5px] underline-offset-4 md:font-[650] md:wrap-anywhere md:no-underline md:hover:underline';

/** Who this is and how to reach them. On a wide screen it stays in view. */
export function ContactRail() {
  return (
    <div id="contact" className="scroll-mt-40">
      <div className="md:sticky md:top-34 lg:top-38 [@media(height<43.75rem)]:md:top-27">
        <h1 className="text-[min(3.25rem,13.4vw)] display leading-[0.96] md:text-5xl lg:text-[3.25rem]">
          {site.name}
        </h1>
        <p className="mt-3.5 max-w-[26ch] text-[1.1875rem] leading-[1.35] font-[650] md:text-xl">
          {site.headline}
        </p>
        <p className="mt-2.5 leading-[1.4] text-soft">{site.availability}</p>
        <ul className="mt-3 flex flex-wrap gap-x-6 md:mt-6.5 md:grid md:text-base lg:text-[1.0625rem] [@media(height<43.75rem)]:md:mt-4">
          <li>
            <a href={`mailto:${contact.email}`} className={wayStyles}>
              <Icon name="email" className="max-md:hidden" />
              <span className="md:hidden">{contact.emailLabel}</span>
              <span className="max-md:hidden">{contact.email}</span>
            </a>
          </li>
          {contact.links.map(({ id, label, url, handle }) => (
            <li key={id}>
              <ExternalLink href={url} className={wayStyles}>
                <Icon name={id} className="max-md:hidden" />
                <span className="md:hidden">{label}</span>
                <span className="max-md:hidden">
                  {handle.split('/').at(-1)}
                  <span className="sr-only">, {label}</span>
                </span>
              </ExternalLink>
            </li>
          ))}
        </ul>
        <p className="mt-4 md:mt-6.5 [@media(height<43.75rem)]:md:mt-4">
          <ResumeLink pdf={resume.pdf} className={buttonStyles('solid')}>
            <Icon name="download" />
            {skim.download}
          </ResumeLink>
        </p>
      </div>
    </div>
  );
}
