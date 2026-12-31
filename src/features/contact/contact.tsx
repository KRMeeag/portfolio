import type { CSSProperties } from 'react';
import { buttonStyles } from '@/components/button/button-styles';
import { ExternalLink } from '@/components/external-link';
import { Icon } from '@/components/icon/icon';
import { ResumeLink } from '@/components/resume/resume-link';
import { contact, explore, resume, ui } from '@/lib/content';
import { getPicture } from '@/lib/pictures';
import type { ContactLink } from '@/three/contact/links';
import { ContactScene } from './contact-scene';
import styles from './contact.module.css';
import { CopyEmail } from './copy-email';
import { Way } from './way';
import wayStyles from './way.module.css';
import { Ways } from './ways';

const { theme, heading, text, email, links, miniMe } = contact;
const colors = { '--page-paper': theme.background, '--page-ink': theme.ink } as CSSProperties;

const objects: ContactLink[] = [
  { way: 'email' },
  ...links.map(({ id, color }) => ({ way: id, color })),
];
const [name, domain] = email.split('@');

/** How to get in touch, with a mini-me that acts out each way. */
export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className={styles.section}
      style={colors}
    >
      <Ways>
        <h2 id="contact-heading" className={`display ${styles.heading}`}>
          {heading}
        </h2>
        <ContactScene
          look={miniMe}
          says={miniMe.says}
          links={objects}
          label={miniMe.description}
          picture={getPicture(miniMe.picture)}
        />
        <div className={styles.details}>
          <p className="max-w-[32ch] text-base leading-[1.4] font-semibold md:text-[1.375rem]">
            {text}
          </p>
          <p className="mt-2 md:mt-6.5">
            <Way way="email">
              <a href={`mailto:${email}`} className={`display ${wayStyles.email}`}>
                {name}
                <wbr />@{domain}
              </a>
            </Way>
          </p>
          <div className="mt-4 flex flex-wrap gap-3 md:mt-6.5">
            <CopyEmail
              email={email}
              labels={{
                copy: ui.copy,
                copied: ui.copied,
                subject: explore.contact.emailAddress,
                done: explore.contact.emailCopied,
                failed: ui.copyFailed,
              }}
            />
            <ResumeLink pdf={resume.pdf} className={buttonStyles('line', 'small')}>
              <Icon name="download" size={18} />
              {ui.resume.label}
            </ResumeLink>
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-0.5 md:mt-6.5 md:gap-x-9 md:gap-y-1.5">
            {links.map(({ id, label, url }) => (
              <li key={id}>
                <Way way={id}>
                  <ExternalLink href={url} className={wayStyles.profile}>
                    <Icon name={id} size={22} />
                    {label}
                  </ExternalLink>
                </Way>
              </li>
            ))}
          </ul>
        </div>
      </Ways>
    </section>
  );
}
