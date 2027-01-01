/** Which way round is shorter, in a row of `count` things that has no end. */
export function shortestWay(from: number, to: number, count: number): 1 | -1 {
  const distance = (((to - from) % count) + count) % count;
  return distance <= count / 2 ? 1 : -1;
}
