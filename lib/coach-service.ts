import {
  buildCoachResult,
  fallbackExtraction,
} from "@/lib/coach";
import { AppError, isAppError, logServerEvent } from "@/lib/errors";
import { translate } from "@/lib/i18n";
import { getSarvamApiKey } from "@/lib/sarvam/config";
import { extractPurchaseWithSarvam } from "@/lib/sarvam/chat";
import type {
  CoachRequest,
  CoachResult,
  ModelExtraction,
} from "@/lib/types";

const NO_KEY_WARNING =
  "SARVAM_API_KEY is not configured; used the local deterministic reader.";
const MODEL_FAILED_WARNING =
  "The language model was unavailable; used the local deterministic reader.";

/**
 * Orchestrates model extraction and the deterministic rule layer. The model
 * never decides the pause: even a perfect extraction goes through
 * buildCoachResult → evaluateRules.
 */
export async function coachPurchase(
  input: CoachRequest,
): Promise<CoachResult> {
  let extraction: ModelExtraction;
  let usedFallback = false;
  let warning: string | null = null;

  const apiKey = getSarvamApiKey();
  if (!apiKey) {
    extraction = fallbackExtraction(input);
    usedFallback = true;
    warning = NO_KEY_WARNING;
  } else {
    try {
      extraction = await extractPurchaseWithSarvam({ input, apiKey });
    } catch (error) {
      extraction = fallbackExtraction(input);
      usedFallback = true;
      warning = MODEL_FAILED_WARNING;
      const code = isAppError(error) ? error.code : "UNKNOWN";
      logServerEvent(`[coach] model unavailable (${code}); using fallback`);
    }
  }

  const amountPaise = extraction.amountPaise;
  if (amountPaise === null) {
    throw new AppError({
      code: "AMOUNT_MISSING",
      status: 422,
      message: translate(input.language, "amountMissingError"),
      retryable: false,
    });
  }

  return buildCoachResult(
    input,
    { ...extraction, amountPaise },
    { usedFallback, warning },
  );
}
