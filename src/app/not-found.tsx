import type { Metadata } from 'next';
import { buttonStyles } from '@/components/button/button-styles';
import { Icon } from '@/components/icon/icon';
import { ResumeLink } from '@/components/resume/resume-link';
import { ErrorLayout } from '@/features/errors/error-layout';
import styles from '@/features/errors/error-layout.module.css';
import { NotFoundScene } from '@/features/errors/not-found-scene';
import { errors, resume, site, ui } from '@/lib/content';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: errors.notFound.title };

export default function NotFound() {
  const { heading, text, home, skim } = errors.notFound;

  return (
    <ErrorLayout
      name={site.name}
      background="bg-marigold"
      heading={heading}
      headerLink={
        <ResumeLink pdf={resume.pdf} className="flex min-h-11 items-center font-semibold text-link">
          {ui.resume.label}
        </ResumeLink>
      }
      text={text}
      scene={<NotFoundScene />}
    >
      <div className={styles.buttons}>
        <a href={routes.explore} className={buttonStyles('solid', 'large')}>
          {home}
          <Icon name="arrow" />
        </a>
        <a href={routes.skim} className={buttonStyles('outline', 'large')}>
          {skim}
        </a>
      </div>
    </ErrorLayout>
  );
}
