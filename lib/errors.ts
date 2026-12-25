export type SarvamService = "chat" | "dictate" | "tts";

export interface AppErrorMeta {
  upstreamStatus?: number;
  requestId?: string | null;
  service?: SarvamService;
}

export class AppError extends Error {
  readonly code: string;
  readonly status: number;
  readonly retryable: boolean;
  readonly meta: AppErrorMeta;

  constructor(args: {
    code: string;
    status: number;
    message: string;
    retryable?: boolean;
    meta?: AppErrorMeta;
    cause?: unknown;
  }) {
    super(args.message, { cause: args.cause });
    this.name = "AppError";
    this.code = args.code;
    this.status = args.status;
    this.retryable = args.retryable ?? false;
    this.meta = args.meta ?? {};
  }
}

export function isAppError(value: unknown): value is AppError {
  return value instanceof AppError;
}

/** Log only routing metadata. Never log request bodies, audio, or keys. */
export function logServerEvent(message: string): void {
  if (process.env.NODE_ENV !== "test") {
    console.warn(message);
  }
}

export async function readResponseJson(
  response: Response,
): Promise<unknown> {
  try {
    return (await response.json()) as unknown;
  } catch {
    return null;
  }
}

export function requestIdFrom(
  response: Response | null,
  body?: unknown,
): string | null {
  const header = response?.headers.get("x-request-id")?.trim();
  if (header) return header;
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    if (typeof record.request_id === "string" && record.request_id.trim()) {
      return record.request_id;
    }
    const nested = record.error;
    if (nested && typeof nested === "object") {
      const nestedId = (nested as Record<string, unknown>).request_id;
      if (typeof nestedId === "string" && nestedId.trim()) return nestedId;
    }
  }
  return null;
}

function serviceLabel(service: SarvamService): string {
  if (service === "dictate") return "Speech-to-text";
  if (service === "tts") return "The voice service";
  return "The reader";
}

/**
 * Convert an upstream HTTP failure into a typed, sanitised error. Codes are
 * deliberately generic so the client can map them to friendly local copy.
 */
export function upstreamError(
  service: SarvamService,
  status: number,
  requestId: string | null = null,
): AppError {
  const meta: AppErrorMeta = {
    service,
    upstreamStatus: status,
    requestId,
  };
  logServerEvent(
    `[sarvam:${service}] upstream status=${status} requestId=${requestId ?? "unknown"}`,
  );

  if (status === 401 || status === 403) {
    return new AppError({
      code: "UPSTREAM_AUTH",
      status: 502,
      message: "Sarvam rejected the server's credentials.",
      retryable: false,
      meta,
    });
  }
  if (status === 402) {
    return new AppError({
      code: "UPSTREAM_CREDITS",
      status: 502,
      message: "The Sarvam credits for this server key are exhausted.",
      retryable: false,
      meta,
    });
  }
  if (status === 429) {
    return new AppError({
      code: "RATE_LIMITED",
      status: 429,
      message: "Sarvam is receiving too many requests. Try again in a moment.",
      retryable: true,
      meta,
    });
  }
  if (status >= 500 || status === 408) {
    return new AppError({
      code: "UPSTREAM_UNAVAILABLE",
      status: 503,
      message: `${serviceLabel(service)} is unavailable right now. Try again in a moment.`,
      retryable: true,
      meta,
    });
  }
  return new AppError({
    code: "UPSTREAM_REJECTED",
    status: 502,
    message: `${serviceLabel(service)} couldn't use that request.`,
    retryable: false,
    meta,
  });
}

export function invalidUpstreamResponse(
  service: SarvamService,
  requestId: string | null = null,
): AppError {
  logServerEvent(
    `[sarvam:${service}] invalid response requestId=${requestId ?? "unknown"}`,
  );
  return new AppError({
    code: "UPSTREAM_INVALID_RESPONSE",
    status: 502,
    message: `${serviceLabel(service)} sent back something we couldn't read.`,
    retryable: true,
    meta: { service, requestId },
  });
}
