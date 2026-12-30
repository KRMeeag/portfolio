import { Footer } from '@/components/footer/footer';
import { SkimHeader } from '@/features/skim/skim-header';
import { site } from '@/lib/content';

export default function Page() {
  return (
    <>
      <SkimHeader />
      <main id="content" className="mx-auto max-w-336 px-4 py-8 md:px-12 md:py-16">
        <h1 className="text-[min(3.25rem,13.4vw)] display lg:text-[3.25rem]">{site.name}</h1>
        <p className="mt-3.5 text-xl font-[650]">{site.headline}</p>
        <p className="mt-2.5 text-soft">{site.availability}</p>
      </main>
      <Footer />
    </>
  );
}
