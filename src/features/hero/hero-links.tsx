import { Icon } from '@/components/icon/icon';
import { ResumeLink } from '@/components/resume/resume-link';
import styles from './hero.module.css';

type Link = { label: string; href: string };

type Props = { contact: Link; work: Link; resume: Link };

const link = 'flex min-h-11 items-center gap-2';

/** The ways out of the hero: the bottom corners on a wide screen, a row under the text on a phone. */
export function HeroLinks({ contact, work, resume }: Props) {
  return (
    <div className={styles.links}>
      <a href={contact.href} className={link}>
        <Icon name="envelope" size={18} />
        <span className="text-link">{contact.label}</span>
        <Icon name="arrow" size={14} className="rotate-90 max-[22.5rem]:hidden" />
      </a>
      <a href={work.href} className={`${link} max-md:hidden`}>
        <span className="text-link">{work.label}</span>
        <Icon name="arrow" size={14} className="rotate-90" />
      </a>
      <ResumeLink pdf={resume.href} className={`${link} md:hidden`}>
        <span className="text-link">{resume.label}</span>
      </ResumeLink>
    </div>
  );
}
