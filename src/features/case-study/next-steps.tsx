import Image from 'next/image';
import { buttonStyles } from '@/components/button/button-styles';
import { HomeLink } from '@/components/home-link/home-link';
import { Icon } from '@/components/icon/icon';
import { caseStudies, type Project } from '@/lib/content';
import { getPicture } from '@/lib/pictures';
import { routes } from '@/lib/routes';

export function NextSteps({ next }: { next: Project }) {
  return (
    <footer className="mt-9 flex flex-wrap items-center justify-between gap-x-10 gap-y-6 border-t-2 border-ink px-5 pt-9 pb-12 md:mt-0 md:py-16 md:pr-10 md:pl-14 lg:pr-18 lg:pl-22">
      <a href={routes.caseStudy(next.slug)} className="group flex items-center gap-5">
        <Image
          {...getPicture(next.box.picture)}
          alt=""
          sizes="88px"
          className="h-auto w-22 drop-shadow-[0_10px_9px_var(--color-shade)] transition-transform duration-350 ease-spring group-hover:scale-106 group-hover:-rotate-5"
        />
        <span>
          <span className="mb-0.75 block font-semibold">{caseStudies.next}</span>
          <span className="block text-[1.625rem] display leading-[1.15]">{next.title}</span>
        </span>
      </a>
      <HomeLink part="contact" className={buttonStyles('solid')}>
        {caseStudies.contact}
        <Icon name="arrow" size={18} />
      </HomeLink>
    </footer>
  );
}
