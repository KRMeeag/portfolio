import type { IconName } from '@/components/icon/drawings';
import { contact, site } from '@/lib/content';

/** The ways to reach the owner, as the business card shows them. */
export const cardWays: { icon: IconName; text: string }[] = [
  { icon: 'email', text: contact.email },
  ...contact.links.map(({ id, handle }) => ({ icon: id, text: handle })),
];

/** Everything on the card in one line, for people who can’t see the picture. */
export const cardText = [site.name, site.jobTitle, ...cardWays.map(({ text }) => text)].join(', ');
