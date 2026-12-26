import { formatINR, translate } from "@/lib/i18n";
import { type RuleId, evaluateRules } from "@/lib/rules";
import {
  MAX_GOAL_PAISE,
  MAX_TEXT_CHARS,
  ModelExtractionSchema,
  type Category,
  type CoachRequest,
  type CoachResult,
  type Language,
  type ModelExtraction,
  type SpendKind,
} from "@/lib/types";

export type ExtractedWithAmount = ModelExtraction & { amountPaise: number };

export interface ModelParseResult {
  extraction: ModelExtraction | null;
  error: string | null;
}

export interface PurchaseReading {
  merchant: string;
  category: Category;
  kind: SpendKind;
}

interface MerchantRule {
  pattern: RegExp;
  merchant: string;
  merchantHi: string;
  category: Category;
}

const MERCHANT_RULES: MerchantRule[] = [
  {
    pattern: /swiggy\s*instamart|instamart|स्विगी\s*इंस्टामार्ट/i,
    merchant: "Swiggy Instamart",
    merchantHi: "स्विगी इंस्टामार्ट",
    category: "quick_commerce",
  },
  {
    pattern: /swiggy|स्विगी|स्विग्गी/i,
    merchant: "Swiggy",
    merchantHi: "स्विगी",
    category: "food_delivery",
  },
  {
    pattern: /zomato|ज़ोमैटो|जोमैटो/i,
    merchant: "Zomato",
    merchantHi: "ज़ोमैटो",
    category: "food_delivery",
  },
  {
    pattern: /domino'?s|डोमिनोज़/i,
    merchant: "Domino's",
    merchantHi: "डोमिनोज़",
    category: "food_delivery",
  },
  {
    pattern: /pizza\s*hut|पिज़्ज़ा\s*हट/i,
    merchant: "Pizza Hut",
    merchantHi: "पिज़्ज़ा हट",
    category: "food_delivery",
  },
  {
    pattern: /mcdonald'?s|मैकडॉनल्ड्स/i,
    merchant: "McDonald's",
    merchantHi: "मैकडॉनल्ड्स",
    category: "food_delivery",
  },
  {
    pattern: /\bkfc\b|केएफसी/i,
    merchant: "KFC",
    merchantHi: "केएफसी",
    category: "food_delivery",
  },
  {
    pattern: /burger\s*king|बर्गर\s*किंग/i,
    merchant: "Burger King",
    merchantHi: "बर्गर किंग",
    category: "food_delivery",
  },
  {
    pattern: /blinkit|ब्लिंकिट/i,
    merchant: "Blinkit",
    merchantHi: "ब्लिंकिट",
    category: "quick_commerce",
  },
  {
    pattern: /\bzepto\b|ज़ेप्टो|जेप्टो/i,
    merchant: "Zepto",
    merchantHi: "ज़ेप्टो",
    category: "quick_commerce",
  },
  {
    pattern: /amazon|अमेज़न|अमेजन/i,
    merchant: "Amazon",
    merchantHi: "अमेज़न",
    category: "shopping",
  },
  {
    pattern: /flipkart|फ़्लिपकार्ट|फ्लिपकार्ट/i,
    merchant: "Flipkart",
    merchantHi: "फ़्लिपकार्ट",
    category: "shopping",
  },
  {
    pattern: /myntra|मिंट्रा/i,
    merchant: "Myntra",
    merchantHi: "मिंट्रा",
    category: "shopping",
  },
  {
    pattern: /\bajio\b|एजियो/i,
    merchant: "AJIO",
    merchantHi: "एजियो",
    category: "shopping",
  },
  {
    pattern: /nykaa|नायका/i,
    merchant: "Nykaa",
    merchantHi: "नायका",
    category: "shopping",
  },
  {
    pattern: /\bcroma\b|क्रोमा/i,
    merchant: "Croma",
    merchantHi: "क्रोमा",
    category: "shopping",
  },
  {
    pattern: /\buber\b|उबर/i,
    merchant: "Uber",
    merchantHi: "उबर",
    category: "travel",
  },
  {
    pattern: /\bola\b|ओला/i,
    merchant: "Ola",
    merchantHi: "ओला",
    category: "travel",
  },
  {
    pattern: /rapido|रैपिडो/i,
    merchant: "Rapido",
    merchantHi: "रैपिडो",
    category: "travel",
  },
  {
    pattern: /irctc|आईआरसीटीसी/i,
    merchant: "IRCTC",
    merchantHi: "आईआरसीटीसी",
    category: "travel",
  },
  {
    pattern: /makemytrip|मेकमायट्रिप/i,
    merchant: "MakeMyTrip",
    merchantHi: "मेकमायट्रिप",
    category: "travel",
  },
  {
    pattern: /redbus|रेडबस/i,
    merchant: "RedBus",
    merchantHi: "रेडबस",
    category: "travel",
  },
  {
    pattern: /indigo|इंडिगो/i,
    merchant: "IndiGo",
    merchantHi: "इंडिगो",
    category: "travel",
  },
  {
    pattern: /netflix|नेटफ़्लिक्स|नेटफ्लिक्स/i,
    merchant: "Netflix",
    merchantHi: "नेटफ़्लिक्स",
    category: "entertainment",
  },
  {
    pattern: /prime\s*video|प्राइम\s*वीडियो/i,
    merchant: "Prime Video",
    merchantHi: "प्राइम वीडियो",
    category: "entertainment",
  },
  {
    pattern: /jiohotstar|hotstar|हॉटस्टार/i,
    merchant: "JioHotstar",
    merchantHi: "जियोहॉटस्टार",
    category: "entertainment",
  },
  {
    pattern: /spotify|स्पॉटिफ़ाई|स्पॉटिफाई/i,
    merchant: "Spotify",
    merchantHi: "स्पॉटिफ़ाई",
    category: "entertainment",
  },
  {
    pattern: /bookmyshow|बुकमायशो/i,
    merchant: "BookMyShow",
    merchantHi: "बुकमायशो",
    category: "entertainment",
  },
  {
    pattern: /\bpvr\b|पीवीआर/i,
    merchant: "PVR",
    merchantHi: "पीवीआर",
    category: "entertainment",
  },
  {
    pattern: /\binox\b|आईनॉक्स/i,
    merchant: "INOX",
    merchantHi: "आईनॉक्स",
    category: "entertainment",
  },
  {
    pattern: /starbucks|स्टारबक्स/i,
    merchant: "Starbucks",
    merchantHi: "स्टारबक्स",
    category: "cafe",
  },
  {
    pattern: /chaayos|चायोस/i,
    merchant: "Chaayos",
    merchantHi: "चायोस",
    category: "cafe",
  },
  {
    pattern: /third\s*wave\s*coffee|थर्ड\s*वेव\s*कॉफ़ी/i,
    merchant: "Third Wave Coffee",
    merchantHi: "थर्ड वेव कॉफ़ी",
    category: "cafe",
  },
  {
    pattern: /blue\s*tokai|ब्लू\s*टोकाई/i,
    merchant: "Blue Tokai",
    merchantHi: "ब्लू टोकाई",
    category: "cafe",
  },
  {
    pattern: /apollo\s*pharmacy|एपोलो\s*फ़ार्मेसी/i,
    merchant: "Apollo Pharmacy",
    merchantHi: "एपोलो फ़ार्मेसी",
    category: "health",
  },
  {
    pattern: /tata\s*1mg|1mg|टाटा\s*1mg/i,
    merchant: "Tata 1mg",
    merchantHi: "टाटा 1mg",
    category: "health",
  },
  {
    pattern: /pharmeasy|फ़ार्मईज़ी/i,
    merchant: "PharmEasy",
    merchantHi: "फ़ार्मईज़ी",
    category: "health",
  },
  {
    pattern: /bigbasket|बिगबास्केट/i,
    merchant: "BigBasket",
    merchantHi: "बिगबास्केट",
    category: "groceries",
  },
  {
    pattern: /\bdmart\b|डीमार्ट/i,
    merchant: "DMart",
    merchantHi: "डीमार्ट",
    category: "groceries",
  },
  {
    pattern: /reliance\s*fresh|रिलायंस\s*फ़्रेश/i,
    merchant: "Reliance Fresh",
    merchantHi: "रिलायंस फ़्रेश",
    category: "groceries",
  },
  {
    pattern: /jiomart|जियोमार्ट/i,
    merchant: "JioMart",
    merchantHi: "जियोमार्ट",
    category: "groceries",
  },
];

const CATEGORY_HINTS: { pattern: RegExp; category: Category }[] = [
  {
    pattern:
      /medicine|medicines|tablet|pharmacy|doctor|hospital|clinic|दवा|दवाइय|इलाज|डॉक्टर|अस्पताल/i,
    category: "health",
  },
  {
    pattern:
      /electric(?:ity)?|बिजली|recharge|रिचार्ज|rent|किराय|emi|insurance|बीमा|gas\s*cylinder|\blpg\b|broadband|\bwifi\b|\bbill\b|बिल/i,
    category: "bills",
  },
  {
    pattern:
      /grocer(?:y|ies)|vegetables?|sabzi|सब्ज|milk|doodh|दूध|ration|राशन/i,
    category: "groceries",
  },
  {
    pattern:
      /biryani|biriyani|pizza|burger|noodles|food\s+delivery|restaurant\s+order|डिलीवरी|बिरयानी|पिज़्ज़ा|बर्गर/i,
    category: "food_delivery",
  },
  {
    pattern: /cafe|coffee|chai|tea|कॉफ़ी|कॉफी|चाय/i,
    category: "cafe",
  },
  {
    pattern:
      /movie|cinema|concert|game|subscription|मूवी|सिनेमा|गेम|सदस्यता/i,
    category: "entertainment",
  },
  {
    pattern:
      /\bcab\b|taxi|flight|train|bus|hotel|trip|travel|टैक्सी|फ़्लाइट|फ्लाइट|ट्रेन|बस|होटल|यात्रा/i,
    category: "travel",
  },
  {
    pattern:
      /shirt|shoe|dress|gift|headphone|laptop|कपड़|जूत|गिफ़्ट|गिफ्ट|टोपी/i,
    category: "shopping",
  },
];

const NEED_LATIN =
  /\b(?:need|needed|urgent|essential|medicine|medicines|medical|tablet|pharmacy|doctor|hospital|clinic|electricity|electric|recharge|rent|emi|insurance|gas|lpg|school|college|tuition|grocery|groceries|vegetables?|sabzi|milk|doodh|ration|petrol|diesel|fuel|metro|bus\s+pass|train\s+ticket|for\s+(?:home|school|office|work))\b/i;
const NEED_DEVANAGARI =
  /ज़रूरी|जरूरी|दवा|दवाइय|इलाज|बिजली|रिचार्ज|किराय|बीमा|राशन|दूध|सब्ज|पेट्रोल|डीज़ल|डीजल|ईंधन|मेट्रो|बस\s*पास|ट्रेन/i;

const HABIT_LATIN =
  /\b(?:habit|daily|every\s*day|again|one\s+more|subscription|netflix|spotify|hotstar|jiohotstar|prime\s+video|cigarette|vape|alcohol|beer|wine|chips|ice\s*cream)\b/i;
const HABIT_DEVANAGARI =
  /आदत|रोज़|रोज|फिर\s+से|एक\s+और|सिगरेट|शराब|बीयर|चिप्स|आइस\s*क्रीम|सदस्यता/i;

const MERCHANT_STOP_WORDS = new Set([
  "pe",
  "par",
  "for",
  "on",
  "at",
  "from",
  "of",
  "to",
  "ka",
  "ki",
  "ke",
  "ko",
  "order",
  "buy",
  "buying",
  "bought",
  "want",
  "wants",
  "need",
  "needs",
  "i",
  "me",
  "my",
  "mujhe",
  "chahiye",
  "kharidna",
  "kharid",
  "liya",
  "lena",
  "hai",
  "a",
  "an",
  "the",
  "some",
  "this",
  "that",
  "please",
  "pls",
  "worth",
  "rs",
  "inr",
  "rupees",
  "का",
  "की",
  "के",
  "को",
  "पर",
  "से",
  "में",
  "और",
  "एक",
  "कोई",
  "मुझे",
  "चाहिए",
  "खरीदना",
  "खरीद",
  "लेना",
  "है",
  "हूँ",
  "हूं",
]);

const RULE_CLAUSES: Record<RuleId, Record<Language, string>> = {
  need: {
    en: "No pause today.",
    hi: "आज कोई रुकावट नहीं।",
    mr: "आज थांबायची गरज नाही.",
    bn: "আজ কোনো বিরতি নেই।",
  },
  small_want: {
    en: "It's under ₹100, so no pause today.",
    hi: "यह ₹100 से कम है, इसलिए आज कोई रुकावट नहीं।",
    mr: "हे ₹100 पेक्षा कमी आहे, म्हणून आज थांबायची गरज नाही.",
    bn: "এটি ₹100-এর কম, তাই আজ কোনো বিরতি নেই।",
  },
  pause_60: {
    en: "You set a 1-minute pause.",
    hi: "आपने 1 मिनट का पल तय किया है।",
    mr: "तुम्ही 1 मिनिटाचा पल ठरवला आहे.",
    bn: "আপনি 1 মিনিটের বিরতি ঠিক করেছেন।",
  },
  pause_600: {
    en: "You set a 10-minute pause.",
    hi: "आपने 10 मिनट का पल तय किया है।",
    mr: "तुम्ही 10 मिनिटांचा पल ठरवला आहे.",
    bn: "আপনি 10 মিনিটের বিরতি ঠিক করেছেন।",
  },
  late_night_food: {
    en: "You set a 10-minute pause for late-night food.",
    hi: "देर रात के खाने के लिए आपने 10 मिनट का पल तय किया है।",
    mr: "रात्री उशिराच्या जेवणासाठी तुम्ही 10 मिनिटांचा पल ठरवला आहे.",
    bn: "রাতের খাবারের অর্ডারের জন্য আপনি 10 মিনিটের বিরতি ঠিক করেছেন।",
  },
};

/**
 * Turn an LLM reply into exactly seven keys and nothing else. Markdown fences
 * and surrounding chatter are tolerated; bad shapes are reported for one repair.
 */
export function parseModelExtraction(raw: string | null): ModelParseResult {
  if (!raw || !raw.trim()) {
    return { extraction: null, error: "empty model reply" };
  }

  const cleaned = raw
    .replace(/^\uFEFF/, "")
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) {
    return { extraction: null, error: "no JSON object found" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return { extraction: null, error: "not valid JSON" };
  }

  const validated = ModelExtractionSchema.safeParse(parsed);
  if (!validated.success) {
    const firstIssue = validated.error.issues[0];
    const path = firstIssue?.path.join(".") || "object";
    return {
      extraction: null,
      error: `schema mismatch at ${path}: ${firstIssue?.message ?? "invalid"}`,
    };
  }

  return { extraction: validated.data, error: null };
}

function parseScaledDecimal(raw: string, decimalPlaces: number): number | null {
  const cleaned = raw.replace(/,/g, "").trim();
  const match = /^(\d+)(?:\.(\d+))?$/.exec(cleaned);
  if (!match?.[1]) return null;

  const whole = match[1];
  const fractionRaw = match[2] ?? "";
  if (
    fractionRaw.length > decimalPlaces &&
    /[1-9]/.test(fractionRaw.slice(decimalPlaces))
  ) {
    return null;
  }

  const fraction = fractionRaw
    .slice(0, decimalPlaces)
    .padEnd(decimalPlaces, "0");
  const value =
    Number(whole) * 10 ** decimalPlaces +
    (fraction ? Number(fraction) : 0);

  if (!Number.isSafeInteger(value)) return null;
  return value;
}

function validPaise(value: number | null): number | null {
  if (value === null || value <= 0 || value > MAX_GOAL_PAISE) return null;
  return value;
}

function toPaise(value: string, isThousands: boolean): number | null {
  // ₹1.2k = 1200 rupees = 120000 paise, so "k" values need 5 decimal places.
  return validPaise(
    parseScaledDecimal(value, isThousands ? 5 : 2),
  );
}

/**
 * Credit-conscious fallback amount extractor. It never invents a number: if
 * no reliable amount is present it returns null and the UI asks for one.
 */
export function extractAmountPaise(text: string): number | null {
  const source = text.replace(/\u00A0/g, " ").replace(/[–—]/g, "-");

  const currencyFirst =
    /(?<![a-z])(?:₹|rs\.?|inr|rupees?|रुपये|रुपए|रु\.?)[\s:=-]*(\d[\d,]*(?:\.\d+)?)\s*(k|हज़ार|हजार)?/i.exec(
      source,
    );
  if (currencyFirst?.[1]) {
    const value = toPaise(currencyFirst[1], Boolean(currencyFirst[2]));
    if (value !== null) return value;
  }

  const currencyAfter =
    /(\d[\d,]*(?:\.\d+)?)\s*(k|हज़ार|हजार)?\s*(?:रुपये|रुपए|रु\.?|rupees?|rs\.?|inr)(?![a-z])/i.exec(
      source,
    );
  if (currencyAfter?.[1]) {
    const value = toPaise(currencyAfter[1], Boolean(currencyAfter[2]));
    if (value !== null) return value;
  }

  // Hinglish shorthand: "1.2k headphones".
  const kShorthand = /(?<![\w.])(\d[\d,]*(?:\.\d+)?)\s*k(?![a-z])/i.exec(
    source,
  );
  if (kShorthand?.[1]) {
    const value = toPaise(kShorthand[1], true);
    if (value !== null) return value;
  }

  // Hinglish price marking: "480 ka order".
  const kaPrice =
    /(?<![\w.])(\d[\d,]*(?:\.\d+)?)\s*(k|हज़ार|हजार)?\s*(?:ka|ki|ke\b|का|की|के)(?=\s|$)/i.exec(
      source,
    );
  if (kaPrice?.[1]) {
    const value = toPaise(kaPrice[1], Boolean(kaPrice[2]));
    if (value !== null) return value;
  }

  const unitsAfter =
    /^(?:%|percent|pm|am|baje|बजे|items?|burgers?|cups?|pcs?|pieces?|kg|kgs|g|gm|gms|grams?|ml|l|ltr|litres?|liters?|km|kms|mins?|minutes?|hours?|hrs?|days?|weeks?|months?|seats?|tickets?|stars?|x)\b/i;
  const tokenPattern = /\d[\d,]*(?:\.\d{1,2})?(?!\d)/g;
  let token: RegExpExecArray | null;

  while ((token = tokenPattern.exec(source)) !== null) {
    const start = token.index;
    const end = start + token[0].length;
    const prevChar = source[start - 1] ?? "";
    const nextChar = source[end] ?? "";

    // Dates, clock times, and version-like strings are not prices.
    if (
      prevChar === "/" ||
      prevChar === ":" ||
      nextChar === "/" ||
      nextChar === ":" ||
      (nextChar === "." && /\d/.test(source[end + 1] ?? ""))
    ) {
      continue;
    }

    const after = source.slice(end, end + 28).trimStart().toLowerCase();
    if (unitsAfter.test(after)) continue;

    const value = toPaise(token[0], false);
    if (value !== null) return value;
  }

  return null;
}

const GENERIC_MERCHANT: Record<Language, string> = {
  en: "This purchase",
  hi: "यह खरीद",
  mr: "ही खरेदी",
  bn: "এই কেনাকাটা",
};

function deriveMerchant(text: string, language: Language): string {
  const withoutAmounts = text
    .replace(
      /(?:₹|rs\.?|inr|rupees?|रुपये|रुपए|रु\.?)\s*\d[\d,]*(?:\.\d+)?\s*(?:k|हज़ार|हजार)?/gi,
      " ",
    )
    .replace(
      /\d[\d,]*(?:\.\d{1,2})?\s*(?:k|हज़ार|हजार)?\b/gi,
      " ",
    )
    .replace(/[()[\]{}"'“”‘’]/g, " ");

  const tokens = withoutAmounts
    .split(/[\s,.;:!?/\\-]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part) => !MERCHANT_STOP_WORDS.has(part.toLowerCase()))
    .slice(0, 5);

  const phrase = tokens
    .map((part) => {
      if (/[\u0900-\u097F]/.test(part)) return part;
      if (part.length <= 1) return part.toUpperCase();
      return `${part.charAt(0).toUpperCase()}${part.slice(1)}`;
    })
    .join(" ")
    .slice(0, 60)
    .trim();

  if (phrase) return phrase;
  return GENERIC_MERCHANT[language];
}

/** Deterministic brand/category/kind reader used when the model is unavailable. */
export function detectPurchase(
  text: string,
  language: Language,
): PurchaseReading {
  const merchantMatch = MERCHANT_RULES.find((rule) =>
    rule.pattern.test(text),
  );

  let category: Category | null = merchantMatch?.category ?? null;
  if (!category) {
    category =
      CATEGORY_HINTS.find((hint) => hint.pattern.test(text))?.category ?? null;
  }
  const resolvedCategory: Category = category ?? "other";

  let merchant: string;
  if (merchantMatch) {
    merchant =
      language === "hi" || language === "mr"
        ? merchantMatch.merchantHi
        : merchantMatch.merchant;
  } else {
    merchant = deriveMerchant(text, language);
  }

  let kind: SpendKind = "want";
  if (resolvedCategory === "health" || resolvedCategory === "bills") {
    kind = "need";
  } else if (
    NEED_LATIN.test(text) ||
    NEED_DEVANAGARI.test(text) ||
    resolvedCategory === "groceries"
  ) {
    kind = "need";
  } else if (
    HABIT_LATIN.test(text) ||
    HABIT_DEVANAGARI.test(text) ||
    (resolvedCategory === "entertainment" &&
      /subscription|netflix|spotify|hotstar/i.test(text))
  ) {
    kind = "habit";
  }

  return { merchant, category: resolvedCategory, kind };
}

function fallbackReason(kind: SpendKind, language: Language): string {
  if (language === "mr") {
    if (kind === "need") return "ही खरी गरज वाटते, लहरी नाही.";
    if (kind === "habit") return "ही एक ओळखीची सवय वाटते.";
    return "हे आताच्या गरजेपेक्षा जास्त इच्छा वाटते.";
  }
  if (language === "bn") {
    if (kind === "need") return "এটা আসল প্রয়োজন মনে হচ্ছে, আবেগ নয়।";
    if (kind === "habit") return "এটা একটা চেনা অভ্যাস মনে হচ্ছে।";
    return "এটা এখনকার প্রয়োজনের চেয়ে বেশি ইচ্ছা মনে হচ্ছে।";
  }
  if (language === "hi") {
    if (kind === "need") return "यह ज़रूरी खर्च लगता है, न कि मन की माँग।";
    if (kind === "habit") return "यह एक जानी-पहचानी आदत लगती है।";
    return "यह अभी की ज़रूरत से ज़्यादा चाह लगती है।";
  }
  if (kind === "need") return "This looks like an essential, not an impulse.";
  if (kind === "habit") return "This looks like a familiar habit taking over.";
  return "This looks like a want, not something you need right now.";
}

function fallbackTone(kind: SpendKind, language: Language): string {
  if (language === "mr") {
    if (kind === "need") return "हे खरोखर गरजेचे वाटते.";
    if (kind === "habit") return "ही सवय आता ताबा घेत आहे असे वाटते.";
    return "ही एक इच्छा वाटते, आणि त्यात काही चूक नाही.";
  }
  if (language === "bn") {
    if (kind === "need") return "এটা সত্যিকারের প্রয়োজন বলেই মনে হচ্ছে।";
    if (kind === "habit") return "মনে হচ্ছে এটা আপনার চেনা অভ্যাস।";
    return "এটা একটা ইচ্ছা, আর তাতে কোনো দোষ নেই।";
  }
  if (language === "hi") {
    if (kind === "need") return "यह सचमुच की ज़रूरत लगती है।";
    if (kind === "habit") return "लगता है आदत अभी पहिए पर है।";
    return "यह एक चाह लगती है, और इसमें कोई बुराई नहीं।";
  }
  if (kind === "need") return "This sounds like a real need.";
  if (kind === "habit") return "This looks like a habit taking the wheel.";
  return "This looks like a want, and that's okay.";
}

/** Pure, deterministic extraction when no language model is available. */
export function fallbackExtraction(input: {
  text: string;
  language: Language;
}): ModelExtraction {
  const amountPaise = extractAmountPaise(input.text);
  const reading = detectPurchase(input.text, input.language);
  return {
    ...reading,
    amountPaise,
    reason: fallbackReason(reading.kind, input.language),
    coachLine: fallbackTone(reading.kind, input.language),
    confidence: amountPaise === null ? 0.3 : 0.55,
  };
}

export function goalImpactPct(amountPaise: number, goalPaise: number): number {
  if (goalPaise <= 0) return 0;
  return Math.round((amountPaise / goalPaise) * 100);
}

const SENTENCE_END: Record<Language, string> = {
  en: ".",
  hi: "।",
  mr: ".",
  bn: "।",
};

function ensureSentenceEnd(text: string, language: Language): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  if (/[.!?।…]$/.test(trimmed)) return trimmed;
  return `${trimmed}${SENTENCE_END[language]}`;
}

/**
 * The model supplies the warm opening line. This function appends the pause
 * sentence owned by the deterministic rule engine, plus goal context. Wording
 * is always ≤500 characters so it fits one TTS request.
 */
export function composeCoachLine(args: {
  toneLine: string;
  ruleId: RuleId;
  pauseSeconds: number;
  language: Language;
  amountPaise: number;
  goalPaise: number;
}): string {
  const { toneLine, ruleId, pauseSeconds, language, amountPaise, goalPaise } =
    args;

  let ruleClause = RULE_CLAUSES[ruleId][language];

  if (pauseSeconds > 0) {
    const pct = goalImpactPct(amountPaise, goalPaise);
    const goalClause = translate(
      language,
      pct < 1 ? "coachGoalImpactUnderOne" : "coachGoalImpact",
      {
        amount: formatINR(amountPaise),
        percent: pct,
        goal: formatINR(goalPaise),
      },
    );
    ruleClause = `${ruleClause.replace(/[.।]$/, "")}; ${goalClause}`;
  }

  const closedTone = ensureSentenceEnd(toneLine, language);
  const full = `${closedTone} ${ruleClause}`.trim();
  if (full.length <= MAX_TEXT_CHARS) return full;

  // Keep the deterministic rule and goal context if the model was wordy.
  if (ruleClause.length <= MAX_TEXT_CHARS) return ruleClause;
  return ruleClause.slice(0, MAX_TEXT_CHARS).trimEnd();
}

export function buildCoachResult(
  input: CoachRequest,
  extraction: ExtractedWithAmount,
  meta: { usedFallback: boolean; warning: string | null },
): CoachResult {
  const rule = evaluateRules({
    amountPaise: extraction.amountPaise,
    category: extraction.category,
    kind: extraction.kind,
    localHour: input.localHour,
  });

  const coachLine = composeCoachLine({
    toneLine: extraction.coachLine,
    ruleId: rule.ruleId,
    pauseSeconds: rule.pauseSeconds,
    language: input.language,
    amountPaise: extraction.amountPaise,
    goalPaise: input.goalPaise,
  });

  return {
    merchant: extraction.merchant,
    amountPaise: extraction.amountPaise,
    category: extraction.category,
    kind: extraction.kind,
    reason: extraction.reason,
    coachLine,
    confidence: extraction.confidence,
    pauseSeconds: rule.pauseSeconds,
    ruleId: rule.ruleId,
    ruleLabel: rule.ruleLabel,
    language: input.language,
    goalPaise: input.goalPaise,
    goalImpactPct: goalImpactPct(extraction.amountPaise, input.goalPaise),
    usedFallback: meta.usedFallback,
    warning: meta.warning,
  };
}
