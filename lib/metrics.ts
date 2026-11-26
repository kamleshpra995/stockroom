export interface MetricsSnapshot {
  upstreamCalls: number;
  upstream429s: number;
  peakCallsPerSecond: number;
  cacheHits: number;
  cacheMisses: number;
}

const WINDOW_MS = 1_000;

// Use globalThis so counters persist across route/module hot-reloads in dev
const globalForMetrics = globalThis as typeof globalThis & {
  __metricsState?: {
    upstreamCalls: number;
    upstream429s: number;
    peakCallsPerSecond: number;
    cacheHits: number;
    cacheMisses: number;
    callTimestamps: number[];
  };
};

function getState() {
  if (!globalForMetrics.__metricsState) {
    globalForMetrics.__metricsState = {
      upstreamCalls: 0,
      upstream429s: 0,
      peakCallsPerSecond: 0,
      cacheHits: 0,
      cacheMisses: 0,
      callTimestamps: [],
    };
  }
  return globalForMetrics.__metricsState;
}

function pruneOldTimestamps(now: number): number[] {
  const state = getState();
  const cutoff = now - WINDOW_MS;
  state.callTimestamps = state.callTimestamps.filter((ts) => ts > cutoff);
  return state.callTimestamps;
}

/**
 * Records an upstream call and updates rolling 1-second peak concurrency.
 * Returns the number of calls in the current rolling 1-second window (including this call).
 */
export function recordUpstreamCall(now: number = Date.now()): number {
  const state = getState();
  state.upstreamCalls += 1;

  const activeCalls = pruneOldTimestamps(now);
  activeCalls.push(now);

  if (activeCalls.length > state.peakCallsPerSecond) {
    state.peakCallsPerSecond = activeCalls.length;
  }

  return activeCalls.length;
}

export function recordUpstream429(): void {
  getState().upstream429s += 1;
}

export function recordCacheHit(): void {
  getState().cacheHits += 1;
}

export function recordCacheMiss(): void {
  getState().cacheMisses += 1;
}

export function getMetrics(): MetricsSnapshot {
  const state = getState();
  pruneOldTimestamps(Date.now());
  return {
    upstreamCalls: state.upstreamCalls,
    upstream429s: state.upstream429s,
    peakCallsPerSecond: state.peakCallsPerSecond,
    cacheHits: state.cacheHits,
    cacheMisses: state.cacheMisses,
  };
}

export function reset(): void {
  const state = getState();
  state.upstreamCalls = 0;
  state.upstream429s = 0;
  state.peakCallsPerSecond = 0;
  state.cacheHits = 0;
  state.cacheMisses = 0;
  state.callTimestamps = [];
}