import { site, ui } from '@/lib/content';

export function Footer() {
  const { city, region, country } = site.location;

  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-6 border-t-[1.5px] border-line px-4 pt-3 pb-5 text-[0.9375rem] font-semibold md:px-12 md:pb-6">
      <span className="py-2.5">{`${site.name} · ${city}, ${region}, ${country}`}</span>
      <a href="#top" className="py-2.5 text-link">
        {ui.footer.top}
      </a>
    </footer>
  );
}
