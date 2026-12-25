import { NextResponse } from "next/server";
import { AppError } from "@/lib/errors";
import { errorResponse, parseJson } from "@/lib/http";
import { getTtsMaxTextChars } from "@/lib/sarvam/config";
import { synthesizeSpeech } from "@/lib/sarvam/tts";
import { VoiceRequestSchema } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const input = await parseJson(request, VoiceRequestSchema);
    const maxChars = getTtsMaxTextChars();
    if (input.text.length > maxChars) {
      throw new AppError({
        code: "TEXT_TOO_LONG",
        status: 422,
        message: `Keep the spoken line to ${maxChars} characters or fewer.`,
        retryable: false,
      });
    }
    const result = await synthesizeSpeech(input);
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
