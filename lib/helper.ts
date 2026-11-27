

export function cacheKey(q: string, category: string): string {
  const clean = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
  return `${clean(category)}|${clean(q)}`;
}

const maxCalls = 5;
const windowMS = 1010; 
const startTimes: number[] = [];
let queue: Promise<void> = Promise.resolve();

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));


export function rateLimited<T>(fn: () => Promise<T>): Promise<T> {
  const turn = queue.then(async () => {
    // 5 calls already started: wait until the oldest is a full window old.
    if (startTimes.length === maxCalls) {
      await sleep(startTimes.shift()! + windowMS - Date.now());
    }
    startTimes.push(Date.now());
  });
  queue = turn;
  return turn.then(fn);
}