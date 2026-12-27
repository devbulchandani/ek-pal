import type { Language } from "@/lib/types";

export type LabCaseExpected = "audio" | "validation-error";

export interface LabCase {
  readonly id: string;
  readonly title: string;
  readonly focus: string;
  readonly language: Language;
  readonly text: string;
  readonly expected: LabCaseExpected;
  readonly expectedErrorCode?: "INVALID_INPUT" | "TEXT_TOO_LONG";
  readonly expectedHttpStatus?: number;
  /** For the Hinglish-to-Hindi case: the Romanised copy a user would see. */
  readonly uiCopy?: string;
  readonly note?: string;
}

const BOUNDARY_TEXT =
  "A calm pause before you pay is a small act of care. Ask yourself one simple question: is this a need, a want, or just a habit? If it is a want, you can still choose it. You are not saying no to yourself; you are giving yourself a moment to decide. The jar is no punishment. It is a record of the times you paused, and that is worth more than any single order. You can begin again tomorrow. Nothing here is a race now. You are allowed to slow down. If you still want it, you can pay with a clear mind.";

/**
 * The fixed Voice Lab test plan. Twelve live cases cover the preview-TTS
 * behaviours we care about; the thirteenth checks the 500-character guard
 * without spending a live call.
 */
export const LAB_CASES: readonly LabCase[] = [
  {
    id: "amount-numbers",
    title: "Amounts and percentages",
    focus: "Amount + number pronunciation",
    language: "en",
    text: "Your ₹480 order is about 10% of your ₹5,000 goal. A ₹1,00,000 purchase would take a much longer pause.",
    expected: "audio",
  },
  {
    id: "brand-names",
    title: "Indian brand names",
    focus: "Brand names",
    language: "en",
    text: "Swiggy, Zomato, Blinkit, Myntra and PhonePe are all one tap away. Take a breath before the next order.",
    expected: "audio",
  },
  {
    id: "hindi-native",
    title: "Native-script Hindi",
    focus: "Native-script Hindi",
    language: "hi",
    text: "आप आराम से इस खर्च के बारे में सोच सकते हैं। यह एक चाहत है, और इसमें कोई गलती नहीं है।",
    expected: "audio",
  },
  {
    id: "hinglish-ui-hindi-audio",
    title: "Hinglish UI, Hindi audio",
    focus: "Hinglish UI mapped to Hindi audio",
    language: "hi",
    uiCopy: "Ek pal ruko, phir soch ke kharche karo.",
    text: "एक पल रुकिए, फिर सोचकर खर्च कीजिए। यह खरीद आपकी ज़रूरत से ज़्यादा इच्छा जैसी लगती है।",
    expected: "audio",
  },
  {
    id: "emotion-tag-happy",
    title: "Emotion tag: happy",
    focus: "One emotion tag",
    language: "en",
    text: "<happy>You paused before paying and kept ₹480 for your goal.</happy> That is a quiet win.",
    expected: "audio",
  },
  {
    id: "sound-tag-sigh",
    title: "Sound tag: sigh",
    focus: "One sound tag",
    language: "en",
    text: "[SIGH] That delivery order can wait a minute. Take a slow breath before you pay.",
    expected: "audio",
  },
  {
    id: "two-sentence-emotional",
    title: "Two-sentence emotional line",
    focus: "Two-sentence emotional line",
    language: "en",
    text: "It's okay to want nice things. You are not bad with money, you just needed one pause.",
    expected: "audio",
  },
  {
    id: "boundary-500",
    title: "Exactly 500 characters",
    focus: "500-character boundary",
    language: "en",
    text: BOUNDARY_TEXT,
    expected: "audio",
  },
  {
    id: "marathi-coach",
    title: "Marathi coach line",
    focus: "Marathi with ₹ and percentages",
    language: "mr",
    text: "तुमच्या निवडीचा आदर करत, हा क्षण शांतपणे अनुभवा. रात्री उशिराच्या जेवणासाठी तुम्ही 10 मिनिटांचा पल ठरवला आहे; ₹480 तुमच्या ₹5,000 लक्ष्याच्या सुमारे 10% आहे.",
    expected: "audio",
  },
  {
    id: "bengali-coach",
    title: "Bengali coach line",
    focus: "Bengali with ₹ and percentages",
    language: "bn",
    text: "একটু শান্ত হয়ে ভাবুন, এই খরচটি আপনার কাছে কতটা জরুরি। রাতের খাবারের অর্ডারের জন্য আপনি 10 মিনিটের বিরতি ঠিক করেছেন; ₹480 আপনার ₹5,000 লক্ষ্যের প্রায় 10%।",
    expected: "audio",
  },
  {
    id: "hindi-goal-number",
    title: "Hindi goal impact",
    focus: "Hindi amounts and percentages",
    language: "hi",
    text: "यह खरीद ₹480 की है, जो आपके ₹5,000 के लक्ष्य का लगभग 10% है। थोड़ा रुकिए, फिर तय कीजिए।",
    expected: "audio",
  },
  {
    id: "bengali-recap",
    title: "Bengali weekly recap",
    focus: "Bengali recap copy",
    language: "bn",
    text: "গত 7 দিন: 2 বার থেমেছেন, 2 বার ছেড়েছেন, জারে ₹960 লেখা আছে। সবচেয়ে বেশি ছাড়া: ফুড ডেলিভারি।",
    expected: "audio",
  },
  {
    id: "over-500-validation",
    title: "Over the limit: 501 characters",
    focus: "Over-limit rejection",
    language: "en",
    text: `${BOUNDARY_TEXT}!`,
    expected: "validation-error",
    expectedErrorCode: "INVALID_INPUT",
    expectedHttpStatus: 400,
    note: "Expected: rejected by /api/voice before any upstream request, with HTTP 400 and INVALID_INPUT (the 500-character request schema cap). This case uses no live voice call.",
  },
];

export const LIVE_LAB_CASES = LAB_CASES.filter(
  (labCase) => labCase.expected === "audio",
);
