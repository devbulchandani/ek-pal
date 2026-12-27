import {
  AppError,
  invalidUpstreamResponse,
  isAppError,
  logServerEvent,
  readResponseJson,
  requestIdFrom,
  upstreamError,
  type AppErrorMeta,
} from "@/lib/errors";
import {
  getTtsTimeoutMs,
  getSarvamApiKey,
  getTtsFallbackModel,
  getTtsModel,
  SARVAM_BASE_URL,
} from "@/lib/sarvam/config";
import {
  FetchNetworkError,
  FetchTimeoutError,
  fetchWithTimeout,
} from "@/lib/sarvam/fetch";
import { speakerForLanguage, ttsLanguageCode } from "@/lib/sarvam/voices";
import {
  TtsResponseSchema,
  type Language,
  type VoiceRequest,
  type VoiceResponse,
} from "@/lib/types";

// Keep the primary + optional fallback inside the route's 120s max duration.
const TTS_TOTAL_BUDGET_MS = 115_000;

interface CallTtsArgs {
  apiKey: string;
  model: string;
  speaker?: string;
  text: string;
  language: Language;
  tier: "latest" | "fallback";
  deadline: number;
  startedAt: number;
}

function timeoutError(message: string): AppError {
  logServerEvent("[sarvam:tts] request timed out");
  return new AppError({
    code: "VOICE_TIMEOUT",
    status: 504,
    message,
    retryable: true,
    meta: { service: "tts" },
  });
}

async function callTts(args: CallTtsArgs): Promise<VoiceResponse> {
  const remaining = args.deadline - Date.now();
  if (remaining < 1000) {
    throw timeoutError("There wasn't enough time left to generate the voice.");
  }
  const timeoutMs = Math.min(getTtsTimeoutMs(), remaining);

  const payload: Record<string, string> = {
    text: args.text,
    language_code: ttsLanguageCode(args.language),
    model: args.model,
  };
  if (args.speaker) payload.speaker = args.speaker;

  let response: Response;
  try {
    response = await fetchWithTimeout(
      `${SARVAM_BASE_URL}/text-to-speech`,
      {
        method: "POST",
        headers: {
          "api-subscription-key": args.apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      },
      timeoutMs,
    );
  } catch (error) {
    if (error instanceof FetchTimeoutError) {
      throw timeoutError("The voice took too long to arrive.");
    }
    if (error instanceof FetchNetworkError) {
      logServerEvent("[sarvam:tts] network request failed");
      throw new AppError({
        code: "VOICE_FAILED",
        status: 502,
        message: "Could not reach the voice service.",
        retryable: true,
        meta: { service: "tts" },
        cause: error,
      });
    }
    throw error;
  }

  const body = await readResponseJson(response);
  const requestId = requestIdFrom(response, body);
  if (!response.ok) {
    throw upstreamError("tts", response.status, requestId);
  }

  const validated = TtsResponseSchema.safeParse(body);
  const audioBase64 = validated.success ? validated.data.audios[0] : undefined;
  if (!validated.success || !audioBase64) {
    throw invalidUpstreamResponse("tts", requestId);
  }

  return {
    audioBase64,
    mimeType: "audio/wav",
    warnings: validated.data.warnings ?? [],
    requestId: validated.data.request_id ?? requestId,
    latencyMs: Math.max(0, Date.now() - args.startedAt),
    modelTier: args.tier,
  };
}

function canTryFallback(error: AppError): boolean {
  const status = error.meta.upstreamStatus;
  if (error.code === "UPSTREAM_AUTH" || error.code === "UPSTREAM_CREDITS") {
    return false;
  }
  if (
    error.code === "VOICE_TIMEOUT" ||
    error.code === "VOICE_FAILED" ||
    error.code === "UPSTREAM_INVALID_RESPONSE" ||
    error.code === "RATE_LIMITED" ||
    error.code === "UPSTREAM_UNAVAILABLE"
  ) {
    return true;
  }
  return typeof status === "number" && status >= 400 && status < 500;
}

function asAppError(error: unknown, meta: AppErrorMeta): AppError {
  if (isAppError(error)) return error;
  return new AppError({
    code: "VOICE_FAILED",
    status: 502,
    message: "Could not generate the voice.",
    retryable: true,
    meta,
    cause: error,
  });
}

/**
 * One latest-voice request, with an optional single stable fallback attempt.
 * The caller always shows the coach text immediately, so any failure here
 * degrades to text-only rather than blocking the pause.
 */
export async function synthesizeSpeech(
  input: VoiceRequest,
): Promise<VoiceResponse> {
  const apiKey = getSarvamApiKey();
  if (!apiKey) {
    throw new AppError({
      code: "SARVAM_NOT_CONFIGURED",
      status: 503,
      message: "Voice is not configured on this server. The text still works.",
      retryable: false,
      meta: { service: "tts" },
    });
  }

  const latestModel = getTtsModel();
  if (!latestModel) {
    throw new AppError({
      code: "VOICE_NOT_CONFIGURED",
      status: 503,
      message: "Voice is not configured on this server. The text still works.",
      retryable: false,
      meta: { service: "tts" },
    });
  }

  const startedAt = Date.now();
  const deadline = startedAt + TTS_TOTAL_BUDGET_MS;

  let primaryError: AppError;
  try {
    return await callTts({
      apiKey,
      model: latestModel,
      speaker: speakerForLanguage(input.language, "latest"),
      text: input.text,
      language: input.language,
      tier: "latest",
      deadline,
      startedAt,
    });
  } catch (error) {
    primaryError = asAppError(error, { service: "tts" });
  }

  if (!canTryFallback(primaryError)) throw primaryError;

  const fallbackModel = getTtsFallbackModel();
  if (!fallbackModel || fallbackModel === latestModel) throw primaryError;
  if (deadline - Date.now() < 3000) throw primaryError;

  try {
    const fallback = await callTts({
      apiKey,
      model: fallbackModel,
      speaker: speakerForLanguage(input.language, "fallback"),
      text: input.text,
      language: input.language,
      tier: "fallback",
      deadline,
      startedAt,
    });
    return {
      ...fallback,
      warnings: [
        `Latest voice unavailable (${primaryError.code}); used the stable fallback.`,
      ],
    };
  } catch (error) {
    const fallbackError = asAppError(error, { service: "tts" });
    logServerEvent(
      `[sarvam:tts] latest voice failed (${primaryError.code}); fallback failed (${fallbackError.code})`,
    );
    throw fallbackError;
  }
}
