import type { BufferGeometry } from 'three';
import { download } from '@/lib/download';
import { skillLogos, type SkillIcon } from '@/lib/skill-logos';
import { createCoin, pressLogo } from '../props/blank-coin';

const COIN = '#fff8ec';

/** A coin that can show the logo of any skill. */
export async function loadCoin() {
  const [coin, file] = await Promise.all([createCoin(COIN), download(skillLogos)]);
  const drawings = new DOMParser().parseFromString(new TextDecoder().decode(file), 'image/svg+xml');
  const logos = new Map<SkillIcon, BufferGeometry>();

  const logoOf = (icon: SkillIcon) => {
    const drawing = drawings.getElementById(icon);
    if (!drawing) throw new Error(`No logo for ${icon}`);
    const logo = logos.get(icon) ?? pressLogo(drawing.innerHTML);
    logos.set(icon, logo);
    return logo;
  };

  return {
    group: coin.group,
    show: (icon: SkillIcon, color: string) => coin.show(logoOf(icon), color),
    dispose() {
      logos.forEach((logo) => logo.dispose());
      coin.dispose();
    },
  };
}
