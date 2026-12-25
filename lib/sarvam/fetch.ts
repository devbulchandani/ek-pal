export class FetchTimeoutError extends Error {
  constructor() {
    super("Request timed out");
    this.name = "FetchTimeoutError";
  }
}

export class FetchNetworkError extends Error {
  constructor() {
    super("Network request failed");
    this.name = "FetchNetworkError";
  }
}

export async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(1, timeoutMs));

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch {
    if (controller.signal.aborted) throw new FetchTimeoutError();
    throw new FetchNetworkError();
  } finally {
    clearTimeout(timer);
  }
}
