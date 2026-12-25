import { NextResponse } from "next/server";
import { AppError } from "@/lib/errors";
import { errorResponse } from "@/lib/http";
import { getSarvamApiKey } from "@/lib/sarvam/config";
import {
  dictateClip,
  isSupportedAudioType,
  MAX_AUDIO_BYTES,
} from "@/lib/sarvam/dictate";
import { LanguageSchema } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function invalidClip(status: number, code: string, message: string): AppError {
  return new AppError({
    code,
    status,
    message,
    retryable: false,
    meta: { service: "dictate" },
  });
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const declaredLength = Number(request.headers.get("content-length") ?? "0");
    if (
      Number.isFinite(declaredLength) &&
      declaredLength > MAX_AUDIO_BYTES + 1_000_000
    ) {
      throw invalidClip(
        413,
        "AUDIO_TOO_LARGE",
        "That clip is too large. Keep it under 10 MB (about 25 seconds).",
      );
    }

    // Checked before reading the upload; no audio is received without a key.
    if (!getSarvamApiKey()) {
      throw new AppError({
        code: "SARVAM_NOT_CONFIGURED",
        status: 503,
        message: "Speech-to-text is not configured on this server. Type it instead.",
        retryable: false,
        meta: { service: "dictate" },
      });
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      throw invalidClip(
        400,
        "UNSUPPORTED_AUDIO",
        "Attach a short audio clip and try again.",
      );
    }

    const file = form.get("file");
    if (!(file instanceof File)) {
      throw invalidClip(
        400,
        "UNSUPPORTED_AUDIO",
        "Attach a short audio clip and try again.",
      );
    }
    if (file.size === 0) {
      throw invalidClip(
        400,
        "UNSUPPORTED_AUDIO",
        "That clip was empty. Try recording again.",
      );
    }
    if (file.size > MAX_AUDIO_BYTES) {
      throw invalidClip(
        413,
        "AUDIO_TOO_LARGE",
        "That clip is too large. Keep it under 10 MB (about 25 seconds).",
      );
    }
    if (!isSupportedAudioType(file.type)) {
      throw invalidClip(
        415,
        "UNSUPPORTED_AUDIO",
        "That audio type is not supported. Try typing instead.",
      );
    }

    const language = LanguageSchema.safeParse(form.get("language"));
    if (!language.success) {
      throw invalidClip(
        400,
        "INVALID_INPUT",
        "Choose a language and try again.",
      );
    }

    const result = await dictateClip({ file, language: language.data });
    if (!result.text) {
      throw new AppError({
        code: "NO_SPEECH",
        status: 422,
        message: "I couldn't hear a purchase in that clip. Try again or type it.",
        retryable: false,
        meta: { service: "dictate" },
      });
    }

    return NextResponse.json({
      text: result.text,
      degraded: result.degraded,
      requestId: result.requestId,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
