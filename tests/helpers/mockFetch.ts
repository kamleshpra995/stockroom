import { vi } from "vitest";

const originalFetch = globalThis.fetch;

export function installMockFetch() {
  const mock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(
      input instanceof Request ? input.url : String(input),
      "http://localhost"
    );
    const name = url.searchParams.get("q") ?? "";
    const category = url.searchParams.get("category") ?? "";
    const signal = init?.signal ?? (input instanceof Request ? input.signal : undefined);

    return new Promise<Response>((resolve, reject) => {
      const abortError = () => new DOMException("The operation was aborted.", "AbortError");

      if (signal?.aborted) {
        reject(abortError());
        return;
      }

      const timer = setTimeout(() => {
        resolve(Response.json([{ name, category }]));
      }, Math.floor(Math.random() * 21));

      signal?.addEventListener("abort", () => {
        clearTimeout(timer);
        reject(abortError());
      });
    });
  });

  globalThis.fetch = mock as typeof fetch;
  return mock;
}

export function restoreFetch() {
  globalThis.fetch = originalFetch;
}
