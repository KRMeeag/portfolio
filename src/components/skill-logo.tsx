import { skillLogos, type SkillIcon } from '@/lib/skill-logos';

type Props = { icon: SkillIcon; className?: string };

/** The logo of a skill in the colour of the text. Its name is always next to it. */
export function SkillLogo({ icon, className }: Props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
      <use href={`${skillLogos}#${icon}`} />
    </svg>
  );
}
