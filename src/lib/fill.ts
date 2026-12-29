/** Puts values into a text: `fill('{current} of {total}', { current: 2, total: 6 })`. */
export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (blank, name: string) => String(values[name] ?? blank));
