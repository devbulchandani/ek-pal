import {
  AppError,
  invalidUpstreamResponse,
  logServerEvent,
  readResponseJson,
  requestIdFrom,
  upstreamError,
} from "@/lib/errors";
import { getSarvamApiKey, SARVAM_BASE_URL } from "@/lib/sarvam/config";
import { FetchTimeoutError, fetchWithTimeout } from "@/lib/sarvam/fetch";
import { dictateLanguageCode } from "@/lib/sarvam/voices";
import { DictateResponseSchema, type Language } from "@/lib/types";

export const MAX_AUDIO_BYTES = 10_000_000;
const DICTATE_TIMEOUT_MS = 50_000;

const SUPPORTED_AUDIO_TYPES = new Set([
  "audio/webm",
  "video/webm",
  "audio/mp4",
  "audio/m4a",
  "audio/x-m4a",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  "audio/ogg",
  "audio/opus",
  "audio/aac",
  "audio/flac",
  "audio/aiff",
  "audio/amr",
  "audio/x-ms-wma",
]);

export function isSupportedAudioType(type: string): boolean {
  const base = type.split(";")[0]?.trim().toLowerCase() ?? "";
  return SUPPORTED_AUDIO_TYPES.has(base);
}

const DICTATE_VOCABULARY = [
  { word: "Swiggy", sounds_like: ["swiggy", "स्विगी"] },
  { word: "Zomato", sounds_like: ["zomato", "ज़ोमैटो"] },
  { word: "Blinkit", sounds_like: ["blinkit", "ब्लिंकिट"] },
  { word: "Zepto", sounds_like: ["zepto", "ज़ेप्टो"] },
  { word: "BigBasket", sounds_like: ["big basket", "बिगबास्केट"] },
  { word: "Netflix", sounds_like: ["netflix", "नेटफ्लिक्स"] },
  { word: "Flipkart", sounds_like: ["flipkart", "फ़्लिपकार्ट"] },
  { word: "Amazon", sounds_like: ["amazon", "अमेज़न"] },
];

export interface DictateResult {
  text: string;
  transcript: string;
  degraded: string | null;
  requestId: string | null;
}

/**
 * Speech-to-text via Sarvam Dictate's short-clip route. The uploaded Blob is
 * sent straight through in memory and is never logged or written to disk.
 */
export async function dictateClip(args: {
  file: File;
  language: Language;
  apiKey?: string;
}): Promise<DictateResult> {
  const apiKey = args.apiKey ?? getSarvamApiKey();
  if (!apiKey) {
    throw new AppError({
      code: "SARVAM_NOT_CONFIGURED",
      status: 503,
      message: "Speech-to-text is not configured on this server. Type it instead.",
      retryable: false,
      meta: { service: "dictate" },
    });
  }

  const form = new FormData();
  form.append("file", args.file, args.file.name || "voice-clip");
  form.append("language_code", dictateLanguageCode(args.language));
  form.append("mode", "codemix");
  form.append("vocabulary", JSON.stringify(DICTATE_VOCABULARY));

  let response: Response;
  try {
    response = await fetchWithTimeout(
      `${SARVAM_BASE_URL}/v2/dictate`,
      {
        method: "POST",
        headers: { "api-subscription-key": apiKey },
        body: form,
      },
      DICTATE_TIMEOUT_MS,
    );
  } catch (error) {
    if (error instanceof FetchTimeoutError) {
      logServerEvent("[sarvam:dictate] request timed out");
      throw new AppError({
        code: "TRANSCRIBE_TIMEOUT",
        status: 504,
        message: "Speech-to-text took too long. Try again or type it instead.",
        retryable: true,
        meta: { service: "dictate" },
        cause: error,
      });
    }
    logServerEvent("[sarvam:dictate] network request failed");
    throw new AppError({
      code: "TRANSCRIBE_FAILED",
      status: 502,
      message: "Could not reach speech-to-text. Try again or type it instead.",
      retryable: true,
      meta: { service: "dictate" },
      cause: error,
    });
  }

  const body = await readResponseJson(response);
  if (!response.ok) {
    throw upstreamError(
      "dictate",
      response.status,
      requestIdFrom(response, body),
    );
  }

  const validated = DictateResponseSchema.safeParse(body);
  if (!validated.success) {
    throw invalidUpstreamResponse("dictate", requestIdFrom(response, body));
  }

  return {
    text: validated.data.text.trim(),
    transcript: validated.data.transcript?.trim() ?? "",
    degraded: validated.data.degraded ?? null,
    requestId:
      validated.data.request_id ?? requestIdFrom(response, body),
  };
}
