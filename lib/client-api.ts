import {
  ApiErrorResponseSchema,
  CoachResultSchema,
  TranscribeResponseSchema,
  VoiceResponseSchema,
  type CoachRequest,
  type CoachResult,
  type Language,
  type TranscribeResponse,
  type VoiceResponse,
} from "@/lib/types";

export class ClientApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly retryable: boolean;

  constructor(args: {
    code: string;
    message: string;
    status: number;
    retryable: boolean;
  }) {
    super(args.message);
    this.name = "ClientApiError";
    this.code = args.code;
    this.status = args.status;
    this.retryable = args.retryable;
  }
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return (await response.json()) as unknown;
  } catch {
    return null;
  }
}

async function errorFromResponse(response: Response): Promise<ClientApiError> {
  const body = await readJson(response);
  const parsed = ApiErrorResponseSchema.safeParse(body);
  if (parsed.success) {
    return new ClientApiError({
      code: parsed.data.error.code,
      message: parsed.data.error.message,
      status: response.status,
      retryable: parsed.data.error.retryable,
    });
  }
  return new ClientApiError({
    code: "REQUEST_FAILED",
    message: "The request could not be completed.",
    status: response.status,
    retryable: response.status === 429 || response.status >= 500,
  });
}

function networkError(): ClientApiError {
  return new ClientApiError({
    code: "NETWORK_ERROR",
    message: "Could not reach Ek Pal.",
    status: 0,
    retryable: true,
  });
}

function abortedError(): ClientApiError {
  return new ClientApiError({
    code: "ABORTED",
    message: "The request was cancelled.",
    status: 0,
    retryable: false,
  });
}

export async function requestCoach(input: CoachRequest): Promise<CoachResult> {
  let response: Response;
  try {
    response = await fetch("/api/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    throw networkError();
  }
  if (!response.ok) throw await errorFromResponse(response);

  const parsed = CoachResultSchema.safeParse(await readJson(response));
  if (!parsed.success) {
    throw new ClientApiError({
      code: "BAD_RESPONSE",
      message: "The coach reply could not be read.",
      status: response.status,
      retryable: true,
    });
  }
  return parsed.data;
}

function clipFilename(blob: Blob): string {
  const type = blob.type.toLowerCase();
  if (type.includes("mp4")) return "voice-clip.m4a";
  if (type.includes("ogg")) return "voice-clip.ogg";
  if (type.includes("wav")) return "voice-clip.wav";
  if (type.includes("mpeg")) return "voice-clip.mp3";
  return "voice-clip.webm";
}

export async function requestTranscription(args: {
  blob: Blob;
  language: Language;
}): Promise<TranscribeResponse> {
  const form = new FormData();
  form.append("file", args.blob, clipFilename(args.blob));
  form.append("language", args.language);

  let response: Response;
  try {
    response = await fetch("/api/transcribe", { method: "POST", body: form });
  } catch {
    throw networkError();
  }
  if (!response.ok) throw await errorFromResponse(response);

  const parsed = TranscribeResponseSchema.safeParse(await readJson(response));
  if (!parsed.success) {
    throw new ClientApiError({
      code: "BAD_RESPONSE",
      message: "The transcript could not be read.",
      status: response.status,
      retryable: true,
    });
  }
  return parsed.data;
}

export async function requestVoice(args: {
  text: string;
  language: Language;
  signal?: AbortSignal;
}): Promise<VoiceResponse> {
  let response: Response;
  try {
    response = await fetch("/api/voice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: args.text, language: args.language }),
      signal: args.signal,
    });
  } catch {
    if (args.signal?.aborted) throw abortedError();
    throw networkError();
  }
  if (!response.ok) throw await errorFromResponse(response);

  const parsed = VoiceResponseSchema.safeParse(await readJson(response));
  if (!parsed.success) {
    throw new ClientApiError({
      code: "BAD_RESPONSE",
      message: "The voice reply could not be read.",
      status: response.status,
      retryable: true,
    });
  }
  return parsed.data;
}

export function base64ToBlobUrl(
  audioBase64: string,
  mimeType: string,
): string {
  const binary = atob(audioBase64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
}
