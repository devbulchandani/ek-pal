import type { RuleId } from "@/lib/rules";
import type { Language, SpendKind } from "@/lib/types";

const en = {
  tagline: "UPI is instant. Take one pause.",
  headerNote: "Local-first · No UPI access",
  langSwitchLabel: "हिंदी",
  langSwitchAria: "Switch to Hindi",
  footerDisclaimer:
    "Not a bank or payment app. No UPI access. Jar is virtual. AI voice.",
  footerCredit: "Built for the Sarvam Year-End Hackathon.",
  pageTitle: "Ek Pal — Pause before you pay",
  resetJar: "Reset jar",
  resetConfirm:
    "Clear your local jar and pause history on this device? This can't be undone.",
  rulesToggle: "How the pause works",
  rulesIntro:
    "Simple rules, applied after the purchase is read. If more than one applies, the longest pause wins.",
  ruleNeedPlain: "A need → no pause.",
  ruleUnder100Plain: "A want or habit under ₹100 → no pause.",
  rule100to999Plain: "A want or habit from ₹100 to ₹999 → 1-minute pause.",
  rule1000Plain: "A want or habit of ₹1,000 or more → 10-minute pause.",
  ruleLateNightPlain:
    "Food delivery between 9 pm and 2 am → at least a 10-minute pause.",
  ruleOverridePlain:
    "“It was a need” before the timer starts → pause cancelled.",
  rulesLanguageNote:
    "Rules use your phone's local time. A small late-night food order still gets the longer pause.",

  heroTitleA: "Pause",
  heroTitleB: "before you pay.",
  heroSubline:
    "UPI is too fast. Add one intentional pause before the next impulse buy.",

  jarTitle: "The Ek Pal jar",
  jarSavedLabel: "Saved so far",
  jarOfGoal: "of {goal} goal",
  jarFootnote:
    "A commitment ledger, not a bank account. Move the real money yourself.",
  jarEmpty: "Your first skipped impulse will land here.",
  jarFull: "Goal crossed. Every pause still counts.",
  jarAria: "Savings jar {percent}% full: {amount} marked of a {goal} goal.",
  jarPausedCount: "{count} paused",
  jarSkippedCount: "{count} skipped",

  captureTitle: "What are you about to buy?",
  captureKicker: "Take one pause",
  captureHint: "Type or speak. One purchase at a time.",
  capturePlaceholder: "e.g. Swiggy pe 480 ka order",
  captureAria: "Describe your purchase and amount",
  tryExample: "Try an example",
  exampleSwiggy: "Swiggy ₹480",
  exampleSwiggyText: "Swiggy 480",
  exampleMedicines: "Medicines ₹650",
  exampleMedicinesText: "Medicines 650",
  micSpeak: "Speak",
  micStop: "Stop",
  micAriaIdle: "Speak what you're buying",
  micRequesting: "Checking the mic…",
  micListening: "Listening… {seconds}s / 25s",
  micTranscribing: "Writing it down…",
  micDenied: "Mic permission is off. No problem — type it instead.",
  micUnavailable:
    "Voice capture isn't available here. You can still type it.",
  micNotConfigured: "Voice capture isn't set up yet. Type it instead.",
  micFailed: "I couldn't catch that. Try again or type it.",
  micNoSpeech: "I didn't hear a purchase. Try again or type it.",
  ctaPause: "Pause before you pay",
  privacyNote:
    "A pause, not a payment app. Nothing leaves your phone except the text or audio you send for analysis.",
  emptyTextError: "Tell me what you're buying, like “Swiggy 480”.",
  retry: "Try again",
  amountMissingError:
    "I couldn't find an amount. Add it, like “Swiggy 480”.",
  textTooLongError: "That's a little long. Keep it under 500 characters.",
  invalidInputError:
    "That didn't look right. Check the purchase and amount, then try again.",
  networkError:
    "I couldn't reach the server. Your words are safe — check your connection and try again.",
  rateLimitError: "Too many requests right now. Try again in a moment.",
  genericError:
    "Something went sideways. Your words are safe — try again.",

  analyzingTitle: "Reading the pause…",
  analyzingBody:
    "Listening for what it is, what it costs, and what is pulling you.",
  analyzingChosen: "You said",

  kindNeed: "Need",
  kindWant: "Want",
  kindHabit: "Habit",
  ruleNeed: "A need — no pause",
  ruleSmallWant: "A small want under ₹100 — no pause",
  rulePause60: "A want or habit from ₹100 to ₹999 — 1-minute pause",
  rulePause600: "A want or habit of ₹1,000 or more — 10-minute pause",
  ruleLateNightFood: "Late-night food delivery — 10-minute pause",

  coachNoPauseTitleNeed: "A need. No pause.",
  coachNoPauseTitleSmall: "A small want. No pause today.",
  coachNoPauseBodyNeed:
    "Go ahead when you're ready. I'll stay out of the way.",
  coachNoPauseBodySmall:
    "Under ₹100, I won't turn a small treat into a timer.",
  coachHeadingReady: "Your pause is ready.",
  coachHeadingWaiting: "Stay with the pause.",
  coachRuleHeading: "The rule you set",
  coachReasonHeading: "How it reads",
  coachAudioPlay: "Hear the pause",
  coachAudioReplay: "Play again",
  coachAudioLoading: "Finding my voice…",
  coachAudioPlaying: "Speaking…",
  coachAudioUnavailable:
    "Voice is resting. The note above is here for you.",
  coachAudioNotConfigured:
    "Voice isn't set up on this device yet. The note above still works.",
  coachFallbackNote:
    "The reader was busy, so this is the simple local reading.",
  coachAudioAria: "Play the spoken coach note",
  editPurchase: "Edit purchase",
  coachGoalImpact: "{amount} is about {percent}% of your {goal} goal.",
  coachGoalImpactUnderOne: "{amount} is under 1% of your {goal} goal.",
  ctaStartPause: "Start the {duration} pause",
  ctaSkipSave: "Skip & save {amount}",
  ctaNeedOverride: "It was a need",
  overrideHint: "Cancels the pause before the timer starts.",
  ctaOkayPay: "Okay, pay",
  overrideCoachLine:
    "Then it's a need. No pause — go ahead when you're ready.",
  overrideReason:
    "You said this was a need, so the pause is cancelled.",
  overrideStamp: "Pause cancelled",

  waitingBody:
    "Nothing is blocked. Take the moment; then choose.",
  waitingComplete: "Pause complete. Your call.",
  waitingTimeLeftAria: "Time left in this pause: {time}",
  payAnyway: "Pay anyway",
  payAnywayLocked: "Pay anyway in {time}",
  timerLabel: "Time left",

  sheetTitle: "Still want to?",
  sheetBody:
    "Open your UPI app yourself. Ek Pal won't pay or open anything for you.",
  sheetConfirm: "Yes, I'll pay",
  sheetCancel: "Keep pausing",
  sheetCloseAria: "Close payment sheet",

  receiptKicker: "Pause receipt",
  receiptSkippedStamp: "Skipped & saved",
  receiptPaidStamp: "Paid after pause",
  receiptNoPauseStamp: "No pause",
  receiptSkippedMessage:
    "{amount} is marked in your “future me” jar. You can still pay later — you chose to pause first.",
  receiptPaidMessage:
    "Logged. You paused and still chose it — that's a conscious choice.",
  receiptNoPauseMessage: "Logged. No pause was needed today.",
  receiptNumber: "No. {number}",
  receiptRuleLabel: "Rule",
  receiptPauseLabel: "Pause",
  receiptTimeLabel: "Local time",
  receiptNoPauseValue: "None",
  receiptJarNote:
    "Marked in the virtual jar. Move the real money yourself when you can.",
  receiptHome: "Back to home",
  receiptSavedChip: "+{amount} to jar",

  durationNone: "No pause",
  durationMinutes: "{minutes} min",
  durationSeconds: "{seconds} sec",
  durationMinutesAdjective: "{minutes}-minute",
  durationSecondsAdjective: "{seconds}-second",

  savedLabel: "Saved",
  skippedLabel: "Skipped",
  paidLabel: "Paid after pause",
  pausedLabel: "Paused",
} as const;

export type TranslationKey = keyof typeof en;

const hi: Record<TranslationKey, string> = {
  tagline: "UPI तुरंत है। एक पल रुकिए।",
  headerNote: "लोकल-फर्स्ट · UPI की पहुँच नहीं",
  langSwitchLabel: "English",
  langSwitchAria: "Switch to English",
  footerDisclaimer:
    "यह बैंक या भुगतान ऐप नहीं है। UPI की पहुँच नहीं। जार आभासी है। आवाज़ AI की है।",
  footerCredit: "Sarvam Year-End Hackathon के लिए बनाया गया।",
  pageTitle: "Ek Pal — भुगतान से पहले एक पल रुकिए",
  resetJar: "जार खाली कीजिए",
  resetConfirm:
    "क्या इस डिवाइस का स्थानीय जार और पल का इतिहास मिटाना है? इसे वापस नहीं किया जा सकता।",
  rulesToggle: "पल कैसे काम करता है",
  rulesIntro:
    "सरल नियम, खरीद पढ़ने के बाद लागू होते हैं। एक से ज़्यादा लागू हों तो सबसे लंबा पल चुना जाता है।",
  ruleNeedPlain: "ज़रूरत → कोई रुकावट नहीं।",
  ruleUnder100Plain: "₹100 से कम की चाह या आदत → कोई रुकावट नहीं।",
  rule100to999Plain: "₹100 से ₹999 तक की चाह या आदत → 1 मिनट का पल।",
  rule1000Plain: "₹1,000 या ज़्यादा की चाह या आदत → 10 मिनट का पल।",
  ruleLateNightPlain:
    "रात 9 बजे से सुबह 2 बजे तक फ़ूड डिलीवरी → कम से कम 10 मिनट का पल।",
  ruleOverridePlain:
    "टाइमर शुरू होने से पहले “यह ज़रूरत थी” → पल रद्द।",
  rulesLanguageNote:
    "नियम आपके फ़ोन का स्थानीय समय देखते हैं। देर रात का छोटा फ़ूड ऑर्डर भी लंबा पल पाता है।",

  heroTitleA: "भुगतान से पहले",
  heroTitleB: "एक पल रुकिए।",
  heroSubline:
    "UPI बहुत तेज़ है। अगली इच्छा की खरीद से पहले एक जान-बूझकर लिया गया पल जोड़िए।",

  jarTitle: "एक पल का जार",
  jarSavedLabel: "अब तक बचाया",
  jarOfGoal: "{goal} के लक्ष्य का",
  jarFootnote:
    "यह संकल्पों का हिसाब है, बैंक खाता नहीं। असली पैसे आप खुद बचत में डालिए।",
  jarEmpty: "पहली बार इच्छा रोकने पर पहला सिक्का यहाँ आएगा।",
  jarFull: "लक्ष्य पूरा। हर एक पल फिर भी गिना जाएगा।",
  jarAria:
    "बचत का जार {percent}% भरा है: {goal} के लक्ष्य में से {amount} दर्ज।",
  jarPausedCount: "{count} बार रुके",
  jarSkippedCount: "{count} बार छोड़ा",

  captureTitle: "आप क्या खरीदने वाले हैं?",
  captureKicker: "एक पल रुकिए",
  captureHint: "लिखिए या बोलिए। एक बार में एक खरीद।",
  capturePlaceholder: "जैसे: Swiggy पे 480 का ऑर्डर",
  captureAria: "अपनी खरीद और रकम लिखिए",
  tryExample: "उदाहरण आज़माइए",
  exampleSwiggy: "Swiggy ₹480",
  exampleSwiggyText: "Swiggy 480",
  exampleMedicines: "दवाइयाँ ₹650",
  exampleMedicinesText: "दवाइयाँ 650",
  micSpeak: "बोलिए",
  micStop: "रोकिए",
  micAriaIdle: "बोलिए कि आप क्या खरीद रहे हैं",
  micRequesting: "माइक जाँच रहे हैं…",
  micListening: "सुन रहे हैं… {seconds}से / 25से",
  micTranscribing: "लिख रहे हैं…",
  micDenied: "माइक की अनुमति बंद है। कोई बात नहीं — नीचे लिखिए।",
  micUnavailable:
    "यहाँ आवाज़ से लिखना उपलब्ध नहीं है। आप लिख सकते हैं।",
  micNotConfigured: "आवाज़ से लिखना अभी सेट नहीं है। नीचे लिखिए।",
  micFailed: "आवाज़ साफ़ नहीं आई। फिर कोशिश कीजिए या लिखिए।",
  micNoSpeech: "कोई खरीद सुनाई नहीं दी। फिर बोलिए या लिखिए।",
  ctaPause: "भुगतान से पहले रुकिए",
  privacyNote:
    "यह भुगतान ऐप नहीं, सिर्फ़ एक पल की रुकावट है। आपका फ़ोन केवल वही छोड़ता है जो टेक्स्ट या ऑडियो आप जाँच के लिए भेजते हैं।",
  emptyTextError: "बताइए क्या खरीद रहे हैं, जैसे “Swiggy 480”।",
  retry: "फिर कोशिश कीजिए",
  amountMissingError: "रकम नहीं मिली। जोड़िए, जैसे “Swiggy 480”।",
  textTooLongError: "यह थोड़ा लंबा है। 500 अक्षरों के अंदर रखिए।",
  invalidInputError:
    "कुछ ठीक नहीं लगा। खरीद और रकम जाँचकर फिर कोशिश कीजिए।",
  networkError:
    "सर्वर तक नहीं पहुँच सका। आपके शब्द सुरक्षित हैं — कनेक्शन जाँचकर फिर कोशिश कीजिए।",
  rateLimitError: "अभी बहुत सारे अनुरोध हैं। थोड़ी देर बाद फिर कोशिश कीजिए।",
  genericError: "कुछ गड़बड़ हो गई। आपके शब्द सुरक्षित हैं — फिर कोशिश कीजिए।",

  analyzingTitle: "इस पल को पढ़ रहे हैं…",
  analyzingBody:
    "देख रहे हैं कि यह क्या है, कितने का है, और क्यों खींच रहा है।",
  analyzingChosen: "आपने कहा",

  kindNeed: "ज़रूरत",
  kindWant: "चाह",
  kindHabit: "आदत",
  ruleNeed: "ज़रूरत — कोई रुकावट नहीं",
  ruleSmallWant: "₹100 से कम की छोटी चाह — कोई रुकावट नहीं",
  rulePause60: "₹100 से ₹999 तक की चाह या आदत — 1 मिनट का पल",
  rulePause600: "₹1,000 या ज़्यादा की चाह या आदत — 10 मिनट का पल",
  ruleLateNightFood: "देर रात की फ़ूड डिलीवरी — 10 मिनट का पल",

  coachNoPauseTitleNeed: "ज़रूरत। कोई रुकावट नहीं।",
  coachNoPauseTitleSmall: "छोटी सी चाह। आज कोई रुकावट नहीं।",
  coachNoPauseBodyNeed: "जब तैयार हों, आगे बढ़िए। मैं रास्ते में नहीं आऊँगा।",
  coachNoPauseBodySmall:
    "₹100 से कम पर मैं छोटी सी चाह को टाइमर नहीं बनाऊँगा।",
  coachHeadingReady: "आपका पल तैयार है।",
  coachHeadingWaiting: "इस पल के साथ रहिए।",
  coachRuleHeading: "आपका तय नियम",
  coachReasonHeading: "कैसा लगता है",
  coachAudioPlay: "यह पल सुनिए",
  coachAudioReplay: "फिर सुनिए",
  coachAudioLoading: "आवाज़ तैयार हो रही है…",
  coachAudioPlaying: "बोल रहे हैं…",
  coachAudioUnavailable:
    "आवाज़ अभी नहीं आ रही। ऊपर लिखी बात आपके लिए है।",
  coachAudioNotConfigured:
    "इस डिवाइस पर आवाज़ अभी सेट नहीं है। ऊपर लिखी बात फिर भी काम करेगी।",
  coachFallbackNote:
    "पढ़ने वाला मॉडल व्यस्त था, इसलिए यह सरल स्थानीय पढ़ाई है।",
  coachAudioAria: "बोली जाने वाली बात सुनिए",
  editPurchase: "खरीद बदलिए",
  coachGoalImpact: "{amount} आपके {goal} लक्ष्य का लगभग {percent}% है।",
  coachGoalImpactUnderOne: "{amount} आपके {goal} लक्ष्य का 1% से भी कम है।",
  ctaStartPause: "{duration} का पल शुरू कीजिए",
  ctaSkipSave: "छोड़िए और {amount} बचाइए",
  ctaNeedOverride: "यह ज़रूरत थी",
  overrideHint: "टाइमर शुरू होने से पहले पल रद्द कर दें।",
  ctaOkayPay: "ठीक है, भुगतान कीजिए",
  overrideCoachLine:
    "तो यह ज़रूरत है। कोई रुकावट नहीं — जब तैयार हों, आगे बढ़िए।",
  overrideReason: "आपने बताया यह ज़रूरत है, इसलिए पल रद्द कर दिया गया।",
  overrideStamp: "पल रद्द",

  waitingBody: "कुछ भी रुका नहीं है। यह पल लीजिए, फिर चुनिए।",
  waitingComplete: "पल पूरा हुआ। फ़ैसला आपका।",
  waitingTimeLeftAria: "इस पल में बाकी समय: {time}",
  payAnyway: "फिर भी भुगतान कीजिए",
  payAnywayLocked: "भुगतान {time} में खुलेगा",
  timerLabel: "बाकी समय",

  sheetTitle: "फिर भी लेना है?",
  sheetBody:
    "अपना UPI ऐप आप खुद खोलिए। Ek Pal न भुगतान करेगा, न कोई ऐप खोलेगा।",
  sheetConfirm: "हाँ, मैं भुगतान करूँगा",
  sheetCancel: "थोड़ा और रुकूँ",
  sheetCloseAria: "भुगतान शीट बंद कीजिए",

  receiptKicker: "पल की रसीद",
  receiptSkippedStamp: "छोड़ा और बचाया",
  receiptPaidStamp: "पल के बाद भुगतान",
  receiptNoPauseStamp: "बिना रुकावट",
  receiptSkippedMessage:
    "{amount} आपके “भविष्य के आप” वाले जार में दर्ज है। बाद में चाहें तो भुगतान कर सकते हैं — पहले आपने एक पल रुकना चुना।",
  receiptPaidMessage:
    "दर्ज हुआ। आपने रुका और फिर भी यही चुना — यह सचेत चुनाव है।",
  receiptNoPauseMessage: "दर्ज हुआ। आज किसी रुकावट की ज़रूरत नहीं थी।",
  receiptNumber: "संख्या {number}",
  receiptRuleLabel: "नियम",
  receiptPauseLabel: "पल",
  receiptTimeLabel: "स्थानीय समय",
  receiptNoPauseValue: "कोई नहीं",
  receiptJarNote:
    "आभासी जार में दर्ज। सुविधा हो तो असली पैसे आप खुद बचत में डालिए।",
  receiptHome: "होम पर लौटिए",
  receiptSavedChip: "जार में +{amount}",

  durationNone: "बिना रुकावट",
  durationMinutes: "{minutes} मिनट",
  durationSeconds: "{seconds} सेकंड",
  durationMinutesAdjective: "{minutes} मिनट",
  durationSecondsAdjective: "{seconds} सेकंड",

  savedLabel: "बचाया",
  skippedLabel: "छोड़ा",
  paidLabel: "पल के बाद भुगतान",
  pausedLabel: "रुके",
};

const dictionaries: Record<Language, Record<TranslationKey, string>> = {
  en,
  hi,
};

type TemplateVars = Record<string, string | number>;

export function translate(
  language: Language,
  key: TranslationKey,
  vars?: TemplateVars,
): string {
  const template = dictionaries[language][key] ?? dictionaries.en[key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    vars[name] === undefined ? `{${name}}` : String(vars[name]),
  );
}

/** Format integer paise as Indian rupees, without floating-point currency. */
export function formatINR(paise: number): string {
  const negative = paise < 0;
  const absolute = Math.abs(Math.trunc(paise));
  const rupees = Math.floor(absolute / 100);
  const remainder = absolute % 100;
  const grouped = new Intl.NumberFormat("en-IN").format(rupees);
  const decimals = remainder === 0 ? "" : `.${String(remainder).padStart(2, "0")}`;
  return `${negative ? "−" : ""}₹${grouped}${decimals}`;
}

export function formatDuration(seconds: number, language: Language): string {
  if (seconds <= 0) return translate(language, "durationNone");
  if (seconds >= 60 && seconds % 60 === 0) {
    return translate(language, "durationMinutes", { minutes: seconds / 60 });
  }
  return translate(language, "durationSeconds", { seconds });
}

export function formatPauseAdjective(
  seconds: number,
  language: Language,
): string {
  if (seconds >= 60 && seconds % 60 === 0) {
    return translate(language, "durationMinutesAdjective", {
      minutes: seconds / 60,
    });
  }
  return translate(language, "durationSecondsAdjective", { seconds });
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function ruleLabelFor(language: Language, ruleId: string): string {
  const keys: Record<RuleId, TranslationKey> = {
    need: "ruleNeed",
    small_want: "ruleSmallWant",
    pause_60: "rulePause60",
    pause_600: "rulePause600",
    late_night_food: "ruleLateNightFood",
  };
  const key = keys[ruleId as RuleId];
  return key ? translate(language, key) : ruleId;
}

export function kindLabel(language: Language, kind: SpendKind): string {
  const keys: Record<SpendKind, TranslationKey> = {
    need: "kindNeed",
    want: "kindWant",
    habit: "kindHabit",
  };
  return translate(language, keys[kind]);
}
