export const GLIDE = 'cubic-bezier(0.16, 1, 0.3, 1)';
export const RUSH = 'cubic-bezier(0.7, 0, 0.84, 0)';
export const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

/** Past the edges of the screen, so that no corner of the round shape is left. */
const BEYOND = 0.15;

const switchSelector = '[data-mode-switch]';
const doorSelector = '[data-skim-door]';

/** Where Skim comes from and goes back to: the button of the loading screen, or the switch. */
export function findDoor() {
  const doors = document.querySelectorAll(`${doorSelector}, ${switchSelector}`);
  const isVisible = (door: Element) => door.checkVisibility({ visibilityProperty: true });
  return [...doors].reverse().find(isVisible);
}

export const isSwitch = (door: Element) => door.matches(switchSelector);

/** The shapes of Skim, as large as the door and larger than the screen. */
export function getShapes(door: DOMRect, screen: { width: number; height: number }) {
  const { top, left, width, height } = door;
  const radius = Math.min(screen.width, screen.height) / 2;
  return {
    /** The door, or the same shape in another size around the same middle. */
    door: (size = 1) => {
      const x = (width * (size - 1)) / 2;
      const y = (height * (size - 1)) / 2;
      const right = screen.width - left - width - x;
      const bottom = screen.height - top - height - y;
      return `inset(${top - y}px ${right}px ${bottom}px ${left - x}px round ${(height * size) / 2}px)`;
    },
    screen: `inset(${-radius * 2 * BEYOND}px round ${radius}px)`,
    middle: { x: left + width / 2, y: top + height / 2 },
  };
}
