import { site } from '@/lib/content';

export default function Page() {
  return (
    <main>
      <h1>{site.name}</h1>
      <p>{site.headline}</p>
    </main>
  );
}
