import { skills } from '@/lib/content';

/** Keeps the words of one skill on one line. */
const unbroken = (name: string) => name.replaceAll(' ', '\u00a0');

export function SkillList() {
  return (
    <dl className="mt-5 grid gap-4.5">
      {skills.groups.map(({ name, skills }) => (
        <div
          key={name}
          className="grid items-baseline gap-x-6 gap-y-0.5 lg:grid-cols-[180px_minmax(0,1fr)]"
        >
          <dt className="font-semibold text-soft">{name}</dt>
          <dd className="text-lg leading-[1.45] font-semibold">
            {skills.map((skill) => unbroken(skill.name)).join(', ')}
          </dd>
        </div>
      ))}
    </dl>
  );
}
