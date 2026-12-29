import { site, ui } from '@/lib/content';

const base = 'flex flex-wrap items-center justify-between gap-x-6 text-[0.9375rem] font-semibold';

const tones = {
  light: 'gap-y-2.5 border-t-[1.5px] border-line px-4 pt-5.5 pb-5 md:px-12 md:pt-3 md:pb-6',
  dark: 'bg-outline px-5 py-1.25 text-straw [--focus:var(--color-straw)] md:min-h-13.5 md:px-12 md:py-1',
};

export function Footer({ tone = 'light' }: { tone?: keyof typeof tones }) {
  const { city, region, country } = site.location;

  return (
    <footer className={`${base} ${tones[tone]}`}>
      <span>{`${site.name} · ${city}, ${region}, ${country}`}</span>
      <a href="#top" className="inline-flex min-h-11 items-center text-link">
        {ui.footer.top}
      </a>
    </footer>
  );
}
