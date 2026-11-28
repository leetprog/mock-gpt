/** Matches real GPT: once installed, replaces the plain bootstrap `cmd` array — pushing a function runs it immediately instead of just enqueuing it. */
export class CommandArray {
  private count = 0;

  push(...fns: Array<() => void>): number {
    fns.forEach((fn) => fn());
    this.count += fns.length;
    return this.count;
  }
}
