import type { RuleId } from "@/lib/rules";
import type { Category, Language, SpendKind } from "@/lib/types";

export interface LanguageOption {
  code: Language;
  nativeName: string;
  englishName: string;
  locale: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: "en", nativeName: "English", englishName: "English", locale: "en-IN" },
  { code: "hi", nativeName: "हिंदी", englishName: "Hindi", locale: "hi-IN" },
  { code: "mr", nativeName: "मराठी", englishName: "Marathi", locale: "mr-IN" },
  { code: "bn", nativeName: "বাংলা", englishName: "Bengali", locale: "bn-IN" },
];

const en = {
  tagline: "UPI is instant. Take one pause.",
  headerNote: "Local-first · No UPI access",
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

  langChangeAria: "Change language",
  navAria: "Main navigation",
  navPause: "Pause",
  navInsights: "Insights",
  navRules: "Rules",

  insightsTitle: "Your pauses add up.",
  insightsSubline:
    "A quiet look at what you chose not to spend on this device.",
  insightsEmptyTitle: "No pauses recorded yet.",
  insightsEmptyBody:
    "Pause before a purchase, then skip it, and your jar and this page will start to fill in.",
  insightsEmptyCta: "Start a pause",
  insightsGoalHeading: "Goal progress",
  insightsGoalOf: "{percent}% of {goal}",
  insightsRemaining: "{amount} to go",
  insightsStatsHeading: "The ledger",
  insightsSkipRate: "Skip rate",
  insightsTopTrigger: "Top trigger",
  insightsTopTriggerNone: "No skips yet",
  insightsRecapHeading: "Last 7 days",
  insightsRecapEmpty: "No pauses in the last 7 days yet.",
  insightsRecapSentence:
    "Last 7 days: {paused} paused, {skipped} skipped, {amount} marked in your jar.",
  insightsRecapTopTrigger: "Most skipped: {category}.",
  insightsRecapPlay: "Play recap",
  insightsRecapAria: "Play the weekly voice recap",
  insightsRecapTapToPlay: "Recap ready — tap to play.",

  categoryFoodDelivery: "Food delivery",
  categoryQuickCommerce: "Quick commerce",
  categoryCafe: "Café",
  categoryGroceries: "Groceries",
  categoryShopping: "Shopping",
  categoryEntertainment: "Entertainment",
  categoryTravel: "Travel",
  categoryHealth: "Health",
  categoryBills: "Bills",
  categoryOther: "Other",

  rulesKicker: "Rules & settings",
  rulesTitle: "Your pause, your way.",
  rulesSubline:
    "The defaults stay simple. Choose your goal, language and what stays on this device.",
  goalHeading: "Savings goal",
  goalBody:
    "A target to aim at. The jar is still only a record of what you chose not to spend.",
  goalInputLabel: "Goal amount in rupees",
  goalSave: "Save goal",
  goalSaved: "Goal updated.",
  goalInvalid: "Enter a whole rupee amount between ₹100 and ₹10,00,00,000.",
  settingsLanguageHeading: "Language",
  settingsLanguageBody:
    "Menus, coach lines and the weekly recap use this language. Voice is available in English, Hindi, Marathi and Bengali.",
  languageSaved: "Language updated.",
  settingsVoiceHeading: "About the voice",
  settingsVoiceBody:
    "The spoken coach is AI-generated using Sarvam's latest TTS model. If voice is unavailable, the text note still works.",
  settingsResetHeading: "Reset jar",
  settingsResetBody:
    "Clears the local jar and pause receipts on this device. Your language and goal stay.",
  resetDone: "Jar cleared. Fresh start.",

  habitsHeading: "Habits & memory",
  habitsSubline:
    "Built only from what you log here and what you pause on in Ek Pal. This stays on your device.",
  habitsWeekLabel: "Optional spends, last 7 days",
  habitsWeekDetail: "Optional pauses: {count} · {kept} kept · {paid} paid",
  habitsWeekEmpty: "No optional pauses on record this week.",
  habitsTopCategory: "Biggest trigger: {category} ({count}×).",
  habitsRepeatLine:
    "You paused on {merchant} up to {count} times in one day this week.",
  habitsSavedLine:
    "You kept {amount} by skipping optional pauses this week.",
  suggestionsHeading: "Other options",
  suggestionsHint:
    "A few things to consider before you pay. You can still choose.",
  suggestionRepeatTitle: "That's pause #{count} at {merchant} today.",
  suggestionRepeatBody:
    "You've come back to the same place today. A pause or something simple at home is another option.",
  suggestionAlreadyOrderedTitle: "Optional spends logged today: {count}.",
  suggestionAlreadyOrderedBody:
    "If this is another order, want to keep today to one? A pause is still here.",
  suggestionGroceriesTitle: "You noted groceries at home today.",
  suggestionGroceriesBody:
    "A quick vegetable khichdi or roti with sautéed veggies could be an easy alternative.",
  suggestionGoalTitle: "This is about {percent}% of your {goal} goal.",
  suggestionGoalBody:
    "Still your choice. Here's what it means for your goal.",
  suggestionsCheckinLabel: "Remember today:",
  suggestionsMemoryHint:
    "Bought vegetables or cooked today? Tell Ek Pal and it will remember on this device.",
  memoryGroceries: "Bought vegetables/groceries",
  memoryHomeCooked: "Cooked at home",
  memoryOrderedOut: "Ordered out",
  memorySkippedDelivery: "Skipped delivery",
  memoryNoteKind: "Note",
  memorySaved: "Noted for today.",
  memoryCheckinHeading: "Today's check-in",
  memoryCheckinHint:
    "Tap what's true today. Ek Pal will remember it on this device.",
  memoryAddNoteLabel: "Or add a note",
  memoryAddNotePlaceholder: "e.g. paneer and rotis at home",
  memoryAddNoteButton: "Remember",
  memoryRememberedHeading: "What Ek Pal remembers",
  memoryRememberedEmpty: "Nothing remembered yet. Add a check-in above.",
  memoryForget: "Forget",
  memoryForgetAria: "Forget memory: {label}",
  memoryClearAll: "Forget all memory",
  memoryClearConfirm:
    "Forget all remembered check-ins on this device? Your pause history and jar are not affected.",
  memoryCleared: "Memory cleared.",
  memoryStayNote:
    "Check-ins stay here until you forget them or clear this browser. Reset jar clears pause history separately.",
  suggestionsSnooze: "Snooze 4 hours",
  suggestionsTurnOff: "Turn off suggestions",
  suggestionsTurnOn: "Turn on suggestions",
  suggestionsShowNow: "Show now",
  suggestionsSettingHeading: "Savings suggestions",
  suggestionsSettingBody:
    "Optional ideas from your own check-ins and pause history. They never block a payment, and you can pause or switch them off.",
  suggestionsSettingOn: "Suggestions are on.",
  suggestionsSettingOff: "Suggestions are off. Your pause flow and memory still work.",
  suggestionsSnoozed: "Suggestions are snoozed until {time}.",
} as const;

export type TranslationKey = keyof typeof en;

const hi: Record<TranslationKey, string> = {
  tagline: "UPI तुरंत है। एक पल रुकिए।",
  headerNote: "लोकल-फर्स्ट · UPI की पहुँच नहीं",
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

  langChangeAria: "भाषा बदलिए",
  navAria: "मुख्य नेविगेशन",
  navPause: "पल",
  navInsights: "सारांश",
  navRules: "नियम",

  insightsTitle: "आपके पल, एक नज़र में।",
  insightsSubline:
    "इस डिवाइस पर आपने क्या न खर्च करना चुना, उसकी एक शांत झलक।",
  insightsEmptyTitle: "अभी कोई पल दर्ज नहीं है।",
  insightsEmptyBody:
    "किसी खरीद से पहले रुकिए और उसे छोड़िए — फिर आपका जार और यह पन्ना भरने लगेगा।",
  insightsEmptyCta: "एक पल शुरू कीजिए",
  insightsGoalHeading: "लक्ष्य की प्रगति",
  insightsGoalOf: "{goal} का {percent}%",
  insightsRemaining: "{amount} बाकी",
  insightsStatsHeading: "हिसाब",
  insightsSkipRate: "छोड़ने की दर",
  insightsTopTrigger: "सबसे बड़ा कारण",
  insightsTopTriggerNone: "अभी कोई छोड़ा नहीं",
  insightsRecapHeading: "पिछले 7 दिन",
  insightsRecapEmpty: "पिछले 7 दिनों में अभी कोई पल नहीं।",
  insightsRecapSentence:
    "पिछले 7 दिन: {paused} बार रुके, {skipped} बार छोड़ा, जार में {amount} दर्ज।",
  insightsRecapTopTrigger: "सबसे ज़्यादा छोड़ा: {category}।",
  insightsRecapPlay: "सारांश सुनिए",
  insightsRecapAria: "साप्ताहिक आवाज़ सारांश सुनिए",
  insightsRecapTapToPlay: "सारांश तैयार है — सुनने के लिए टैप कीजिए।",

  categoryFoodDelivery: "फ़ूड डिलीवरी",
  categoryQuickCommerce: "क्विक कॉमर्स",
  categoryCafe: "कैफ़े",
  categoryGroceries: "किराना",
  categoryShopping: "खरीदारी",
  categoryEntertainment: "मनोरंजन",
  categoryTravel: "यात्रा",
  categoryHealth: "सेहत",
  categoryBills: "बिल",
  categoryOther: "अन्य",

  rulesKicker: "नियम और सेटिंग्स",
  rulesTitle: "आपका पल, आपके तरीके से।",
  rulesSubline:
    "डिफ़ॉल्ट सरल हैं। अपना लक्ष्य, भाषा और इस डिवाइस पर रहने वाली चीज़ें चुनिए।",
  goalHeading: "बचत लक्ष्य",
  goalBody:
    "एक लक्ष्य जिसकी तरफ़ बढ़ना है। जार फिर भी सिर्फ़ इसका हिसाब है कि आपने क्या न खर्च करना चुना।",
  goalInputLabel: "लक्ष्य रकम (रुपयों में)",
  goalSave: "लक्ष्य सेव कीजिए",
  goalSaved: "लक्ष्य अपडेट हो गया।",
  goalInvalid: "₹100 से ₹10,00,00,000 के बीच पूरी रकम डालिए।",
  settingsLanguageHeading: "भाषा",
  settingsLanguageBody:
    "मेन्यू, कोच लाइनें और साप्ताहिक सारांश इसी भाषा में होंगे। आवाज़ अंग्रेज़ी, हिंदी, मराठी और बांग्ला में उपलब्ध है।",
  languageSaved: "भाषा अपडेट हो गई।",
  settingsVoiceHeading: "आवाज़ के बारे में",
  settingsVoiceBody:
    "बोली जाने वाली कोच लाइन Sarvam's latest TTS model से AI द्वारा बनाई जाती है। आवाज़ उपलब्ध न हो तो लिखी बात फिर भी काम करती है।",
  settingsResetHeading: "जार रीसेट कीजिए",
  settingsResetBody:
    "इस डिवाइस का स्थानीय जार और पल की रसीदें मिटा देता है। आपकी भाषा और लक्ष्य बने रहते हैं।",
  resetDone: "जार खाली। नई शुरुआत।",

  habitsHeading: "आदतें और यादें",
  habitsSubline:
    "सिर्फ़ इससे बनता है जो आप यहाँ दर्ज करते हैं और Ek Pal में जिस पर आप रुकते हैं। यह आपके डिवाइस पर ही रहता है।",
  habitsWeekLabel: "पिछले 7 दिनों के वैकल्पिक खर्च",
  habitsWeekDetail: "वैकल्पिक पल: {count} · {kept} बचाए · {paid} चुकाए",
  habitsWeekEmpty: "इस हफ़्ते अभी कोई वैकल्पिक पल दर्ज नहीं है।",
  habitsTopCategory: "सबसे बड़ा कारण: {category} ({count} बार रुके)।",
  habitsRepeatLine:
    "इस हफ़्ते एक ही दिन {merchant} पर आप {count} बार तक रुके।",
  habitsSavedLine:
    "इस हफ़्ते वैकल्पिक पल छोड़कर आपने {amount} बचाए।",
  suggestionsHeading: "दूसरे विकल्प",
  suggestionsHint:
    "भुगतान से पहले सोचने के लिए कुछ बातें। चुनाव आपका ही है।",
  suggestionRepeatTitle: "आज {merchant} पर यह आपका पल #{count} है।",
  suggestionRepeatBody:
    "आज आप उसी जगह पर दोबारा आए हैं। एक पल रुकना या घर पर कुछ आसान बनाना भी एक विकल्प है।",
  suggestionAlreadyOrderedTitle: "आज दर्ज वैकल्पिक खर्च: {count}।",
  suggestionAlreadyOrderedBody:
    "अगर यह एक और ऑर्डर है, तो क्या आज इसे एक ही तक रखना चाहेंगे? पल रुकना अभी भी मौजूद है।",
  suggestionGroceriesTitle: "आपने आज घर पर सब्ज़ियाँ होने की बात दर्ज की है।",
  suggestionGroceriesBody:
    "झटपट सब्ज़ी खिचड़ी या सब्ज़ी के साथ रोटी एक आसान विकल्प हो सकती है।",
  suggestionGoalTitle: "यह आपके {goal} लक्ष्य का लगभग {percent}% है।",
  suggestionGoalBody:
    "फ़ैसला फिर भी आपका है। यहाँ देखिए इसका आपके लक्ष्य पर क्या मतलब है।",
  suggestionsCheckinLabel: "आज की बात याद रखें:",
  suggestionsMemoryHint:
    "आज सब्ज़ियाँ खरीदीं या घर पर खाना बनाया? Ek Pal को बताइए, वह इस डिवाइस पर याद रखेगा।",
  memoryGroceries: "सब्ज़ियाँ/किराना खरीदा",
  memoryHomeCooked: "घर पर खाना बनाया",
  memoryOrderedOut: "बाहर से ऑर्डर किया",
  memorySkippedDelivery: "डिलीवरी छोड़ी",
  memoryNoteKind: "नोट",
  memorySaved: "आज के लिए याद रखा।",
  memoryCheckinHeading: "आज का चेक-इन",
  memoryCheckinHint:
    "आज जो सच है उसे टैप कीजिए। Ek Pal इसे इस डिवाइस पर याद रखेगा।",
  memoryAddNoteLabel: "या एक नोट जोड़िए",
  memoryAddNotePlaceholder: "जैसे घर पर पनीर और रोटियाँ हैं",
  memoryAddNoteButton: "याद रखो",
  memoryRememberedHeading: "Ek Pal को क्या याद है",
  memoryRememberedEmpty: "अभी कुछ याद नहीं है। ऊपर चेक-इन जोड़िए।",
  memoryForget: "भुला दो",
  memoryForgetAria: "यह याद भुला दो: {label}",
  memoryClearAll: "सारी यादें भुला दो",
  memoryClearConfirm:
    "इस डिवाइस की सारी याद रखी चेक-इन भुला दें? आपका पल इतिहास और जार नहीं बदलेंगे।",
  memoryCleared: "यादें मिट गईं।",
  memoryStayNote:
    "चेक-इन तब तक रहते हैं जब तक आप उन्हें भूलें या ब्राउज़र साफ़ करें। जार रीसेट से पल इतिहास अलग से साफ़ होता है।",
  suggestionsSnooze: "4 घंटे के लिए टालें",
  suggestionsTurnOff: "सुझाव बंद करें",
  suggestionsTurnOn: "सुझाव चालू करें",
  suggestionsShowNow: "अभी दिखाएँ",
  suggestionsSettingHeading: "बचत के सुझाव",
  suggestionsSettingBody:
    "आपके अपने चेक-इन और पॉज़ इतिहास से वैकल्पिक सुझाव। ये भुगतान कभी नहीं रोकते; आप इन्हें टाल या बंद कर सकते हैं।",
  suggestionsSettingOn: "सुझाव चालू हैं।",
  suggestionsSettingOff: "सुझाव बंद हैं। आपका पॉज़ फ़्लो और यादें फिर भी काम करती हैं।",
  suggestionsSnoozed: "{time} तक सुझाव टाले गए हैं।",
};

const mr: Record<TranslationKey, string> = {
  tagline: "UPI त्वरित आहे. एक पल थांबा.",
  headerNote: "लोकल-फर्स्ट · UPI प्रवेश नाही",
  footerDisclaimer:
    "हे बँक किंवा पेमेंट अॅप नाही. UPI प्रवेश नाही. जार आभासी आहे. आवाज AI चा आहे.",
  footerCredit: "Sarvam Year-End Hackathon साठी बनवले.",
  pageTitle: "Ek Pal — पैसे देण्यापूर्वी एक पल थांबा",
  resetJar: "जार रिकामा करा",
  resetConfirm:
    "या डिव्हाइसवरचा स्थानिक जार आणि पलांचा इतिहास मिटवायचा? हे परत आणता येणार नाही.",
  rulesToggle: "पल कसा काम करतो",
  rulesIntro:
    "खरेदी वाचल्यानंतर सोपे नियम लागू होतात. एकापेक्षा जास्त नियम लागू झाले तर सर्वात मोठा पल निवडला जातो.",
  ruleNeedPlain: "गरज → थांबायची गरज नाही.",
  ruleUnder100Plain: "₹100 पेक्षा कमी इच्छा किंवा सवय → थांबायची गरज नाही.",
  rule100to999Plain: "₹100 ते ₹999 पर्यंतची इच्छा किंवा सवय → 1 मिनिटाचा पल.",
  rule1000Plain: "₹1,000 किंवा जास्त इच्छा किंवा सवय → 10 मिनिटांचा पल.",
  ruleLateNightPlain:
    "रात्री 9 ते सकाळी 2 या वेळेत फूड डिलिव्हरी → कमीत कमी 10 मिनिटांचा पल.",
  ruleOverridePlain:
    "टाइमर सुरू होण्यापूर्वी “ही गरज होती” → पल रद्द.",
  rulesLanguageNote:
    "नियम तुमच्या फोनची स्थानिक वेळ पाहतात. रात्री उशिराची छोटी फूड ऑर्डरही मोठा पल मिळवते.",

  heroTitleA: "पैसे देण्याआधी",
  heroTitleB: "एक पल थांबा.",
  heroSubline:
    "UPI खूप वेगवान आहे. पुढच्या भावनिक खरेदीपूर्वी एक जाणीवपूर्वक पल जोडा.",

  jarTitle: "एक पलाचा जार",
  jarSavedLabel: "आतापर्यंत वाचवले",
  jarOfGoal: "{goal} लक्ष्यापैकी",
  jarFootnote:
    "हे संकल्पांची नोंदवही आहे, बँक खाते नाही. खरे पैसे तुम्ही स्वतः बचतीत टाका.",
  jarEmpty: "पहिल्यांदा इच्छा सोडल्यावर पहिले नाणे इथे येईल.",
  jarFull: "लक्ष्य पूर्ण झाले. प्रत्येक पल अजूनही मोजला जाईल.",
  jarAria:
    "बचतीचा जार {percent}% भरला आहे: {goal} लक्ष्यापैकी {amount} नोंदले आहे.",
  jarPausedCount: "{count} वेळा थांबले",
  jarSkippedCount: "{count} वेळा सोडले",

  captureTitle: "तुम्ही काय विकत घेणार आहात?",
  captureKicker: "एक पल थांबा",
  captureHint: "लिहा किंवा बोला. एका वेळी एक खरेदी.",
  capturePlaceholder: "उदा. Swiggy वर 480 ची ऑर्डर",
  captureAria: "तुमची खरेदी आणि रक्कम लिहा",
  tryExample: "उदाहरण वापरा",
  exampleSwiggy: "Swiggy ₹480",
  exampleSwiggyText: "Swiggy 480",
  exampleMedicines: "औषधे ₹650",
  exampleMedicinesText: "औषधे 650",
  micSpeak: "बोला",
  micStop: "थांबा",
  micAriaIdle: "तुम्ही काय विकत घेणार आहात ते बोला",
  micRequesting: "मायक्रोफोन तपासत आहे…",
  micListening: "ऐकत आहे… {seconds}से / 25से",
  micTranscribing: "लिहून घेत आहे…",
  micDenied: "मायक्रोफोनची परवानगी बंद आहे. काही हरकत नाही — खाली लिहा.",
  micUnavailable: "इथे आवाजातून लिहिणे उपलब्ध नाही. तुम्ही लिहू शकता.",
  micNotConfigured: "आवाजातून लिहिणे अजून सेट केलेले नाही. खाली लिहा.",
  micFailed: "आवाज साफ आला नाही. पुन्हा प्रयत्न करा किंवा लिहा.",
  micNoSpeech: "कोणतीही खरेदी ऐकू आली नाही. पुन्हा बोला किंवा लिहा.",
  ctaPause: "पैसे देण्यापूर्वी थांबा",
  privacyNote:
    "हे पेमेंट अॅप नाही, फक्त एका पलाची थांबणी आहे. तुमचा फोन फक्त तुम्ही विश्लेषणासाठी पाठवलेला मजकूर किंवा ऑडिओ सोडतो.",
  emptyTextError: "काय विकत घेणार आहात ते सांगा, जसे “Swiggy 480”.",
  retry: "पुन्हा प्रयत्न करा",
  amountMissingError: "रक्कम सापडली नाही. जोडा, जसे “Swiggy 480”.",
  textTooLongError: "हे थोडे मोठे आहे. 500 अक्षरांच्या आत ठेवा.",
  invalidInputError:
    "काहीतरी बरोबर वाटले नाही. खरेदी आणि रक्कम तपासून पुन्हा प्रयत्न करा.",
  networkError:
    "सर्व्हरपर्यंत पोहोचता आले नाही. तुमचे शब्द सुरक्षित आहेत — कनेक्शन तपासून पुन्हा प्रयत्न करा.",
  rateLimitError: "आत्ता खूप विनंत्या आल्या आहेत. थोड्या वेळाने पुन्हा प्रयत्न करा.",
  genericError: "काहीतरी गडबड झाली. तुमचे शब्द सुरक्षित आहेत — पुन्हा प्रयत्न करा.",

  analyzingTitle: "हा पल वाचत आहे…",
  analyzingBody:
    "हे काय आहे, कितीचे आहे आणि कशामुळे ओढात आहे हे पाहत आहे.",
  analyzingChosen: "तुम्ही म्हणालात",

  kindNeed: "गरज",
  kindWant: "इच्छा",
  kindHabit: "सवय",
  ruleNeed: "गरज — थांबायची गरज नाही",
  ruleSmallWant: "₹100 पेक्षा कमी इच्छा — थांबायची गरज नाही",
  rulePause60: "₹100 ते ₹999 पर्यंतची इच्छा किंवा सवय — 1 मिनिटाचा पल",
  rulePause600: "₹1,000 किंवा जास्त इच्छा किंवा सवय — 10 मिनिटांचा पल",
  ruleLateNightFood: "रात्री उशिराची फूड डिलिव्हरी — 10 मिनिटांचा पल",

  coachNoPauseTitleNeed: "गरज. थांबायची गरज नाही.",
  coachNoPauseTitleSmall: "छोटी इच्छा. आज थांबायची गरज नाही.",
  coachNoPauseBodyNeed: "तयार असाल तेव्हा पुढे जा. मी रस्त्यात येणार नाही.",
  coachNoPauseBodySmall:
    "₹100 पेक्षा कमी रकमेवर मी छोट्या आनंदाला टाइमर बनवणार नाही.",
  coachHeadingReady: "तुमचा पल तयार आहे.",
  coachHeadingWaiting: "या पलात थांबा.",
  coachRuleHeading: "तुमचा ठरवलेला नियम",
  coachReasonHeading: "याचा अर्थ",
  coachAudioPlay: "हा पल ऐका",
  coachAudioReplay: "पुन्हा ऐका",
  coachAudioLoading: "आवाज तयार होत आहे…",
  coachAudioPlaying: "बोलत आहे…",
  coachAudioUnavailable:
    "आवाज आत्ता येत नाही. वरील ओळ तुमच्यासाठी आहे.",
  coachAudioNotConfigured:
    "या डिव्हाइसवर आवाज सेट केलेला नाही. वरील ओळ तरीही चालेल.",
  coachFallbackNote:
    "वाचणारा मॉडेल व्यस्त होता, म्हणून हे सोपे स्थानिक वाचन आहे.",
  coachAudioAria: "बोललेली कोच ओळ ऐका",
  editPurchase: "खरेदी बदला",
  coachGoalImpact:
    "{amount} तुमच्या {goal} लक्ष्याच्या सुमारे {percent}% आहे.",
  coachGoalImpactUnderOne:
    "{amount} तुमच्या {goal} लक्ष्याच्या 1% पेक्षाही कमी आहे.",
  ctaStartPause: "{duration} पल सुरू करा",
  ctaSkipSave: "सोडा आणि {amount} वाचवा",
  ctaNeedOverride: "ही गरज होती",
  overrideHint: "टाइमर सुरू होण्यापूर्वी पल रद्द करा.",
  ctaOkayPay: "ठीक आहे, पेमेंट करा",
  overrideCoachLine:
    "मग ही गरज आहे. थांबायची गरज नाही — तयार असाल तेव्हा पुढे जा.",
  overrideReason: "तुम्ही ही गरज असल्याचे सांगितले, म्हणून पल रद्द केला.",
  overrideStamp: "पल रद्द",

  waitingBody: "काहीही थांबवलेले नाही. हा पल घ्या, मग निवडा.",
  waitingComplete: "पल पूर्ण झाला. निर्णय तुमचा.",
  waitingTimeLeftAria: "या पलात उरलेला वेळ: {time}",
  payAnyway: "तरीही पेमेंट करा",
  payAnywayLocked: "पेमेंट {time} मध्ये उघडेल",
  timerLabel: "उरलेला वेळ",

  sheetTitle: "तरीही घ्यायचे का?",
  sheetBody:
    "तुमचे UPI अॅप तुम्हीच उघडा. Ek Pal पेमेंट करणार नाही किंवा कोणतेही अॅप उघडणार नाही.",
  sheetConfirm: "हो, मी पेमेंट करेन",
  sheetCancel: "अजून थोडे थांबू",
  sheetCloseAria: "पेमेंट शीट बंद करा",

  receiptKicker: "पलाची पावती",
  receiptSkippedStamp: "सोडले आणि वाचवले",
  receiptPaidStamp: "पलानंतर पेमेंट",
  receiptNoPauseStamp: "थांबण्याची गरज नाही",
  receiptSkippedMessage:
    "{amount} तुमच्या “पुढच्या तुम्ही” जारमध्ये नोंदले आहे. नंतर हवे तर पेमेंट करू शकता — आधी तुम्ही एक पल थांबणे निवडले.",
  receiptPaidMessage:
    "नोंदले. तुम्ही थांबलात आणि तरीही तेच निवडले — ही एक जाणीवपूर्वक निवड आहे.",
  receiptNoPauseMessage: "नोंदले. आज थांबण्याची गरज नव्हती.",
  receiptNumber: "क्रमांक {number}",
  receiptRuleLabel: "नियम",
  receiptPauseLabel: "पल",
  receiptTimeLabel: "स्थानिक वेळ",
  receiptNoPauseValue: "काही नाही",
  receiptJarNote:
    "आभासी जारमध्ये नोंदले. जमल्यास खरे पैसे तुम्ही स्वतः बचतीत टाका.",
  receiptHome: "होमवर परत या",
  receiptSavedChip: "जारमध्ये +{amount}",

  durationNone: "थांबण्याची गरज नाही",
  durationMinutes: "{minutes} मिनिटे",
  durationSeconds: "{seconds} सेकंद",
  durationMinutesAdjective: "{minutes} मिनिटांचा",
  durationSecondsAdjective: "{seconds} सेकंदांचा",

  savedLabel: "वाचवले",
  skippedLabel: "सोडले",
  paidLabel: "पलानंतर पेमेंट",
  pausedLabel: "थांबले",

  langChangeAria: "भाषा बदला",
  navAria: "मुख्य नेव्हिगेशन",
  navPause: "पल",
  navInsights: "सारांश",
  navRules: "नियम",

  insightsTitle: "तुमचे पल, एका दृष्टिक्षेपात.",
  insightsSubline:
    "या डिव्हाइसवर तुम्ही काय खर्च न करणे निवडले, त्याची शांत झलक.",
  insightsEmptyTitle: "अजून कोणताही पल नोंदलेला नाही.",
  insightsEmptyBody:
    "खरेदीपूर्वी थांबा आणि ती सोडा — मग तुमचा जार आणि हे पान भरण्यास सुरुवात होईल.",
  insightsEmptyCta: "एक पल सुरू करा",
  insightsGoalHeading: "लक्ष्याची प्रगती",
  insightsGoalOf: "{goal} पैकी {percent}%",
  insightsRemaining: "{amount} बाकी",
  insightsStatsHeading: "हिशोब",
  insightsSkipRate: "सोडण्याचा दर",
  insightsTopTrigger: "सर्वात मोठे कारण",
  insightsTopTriggerNone: "अजून काही सोडलेले नाही",
  insightsRecapHeading: "गेले 7 दिवस",
  insightsRecapEmpty: "गेल्या 7 दिवसांत अजून कोणताही पल नाही.",
  insightsRecapSentence:
    "गेले 7 दिवस: {paused} वेळा थांबले, {skipped} वेळा सोडले, जारमध्ये {amount} नोंदले.",
  insightsRecapTopTrigger: "सर्वात जास्त सोडले: {category}.",
  insightsRecapPlay: "सारांश ऐका",
  insightsRecapAria: "साप्ताहिक आवाज सारांश ऐका",
  insightsRecapTapToPlay: "सारांश तयार आहे — ऐकण्यासाठी टॅप करा.",

  categoryFoodDelivery: "फूड डिलिव्हरी",
  categoryQuickCommerce: "क्विक कॉमर्स",
  categoryCafe: "कॅफे",
  categoryGroceries: "किराणा",
  categoryShopping: "खरेदी",
  categoryEntertainment: "मनोरंजन",
  categoryTravel: "प्रवास",
  categoryHealth: "आरोग्य",
  categoryBills: "बिले",
  categoryOther: "इतर",

  rulesKicker: "नियम आणि सेटिंग्ज",
  rulesTitle: "तुमचा पल, तुमच्या पद्धतीने.",
  rulesSubline:
    "डिफॉल्ट सोपे आहेत. तुमचे ध्येय, भाषा आणि या डिव्हाइसवर राहणाऱ्या गोष्टी निवडा.",
  goalHeading: "बचत लक्ष्य",
  goalBody:
    "हे एक ध्येय आहे. जार तरीही तुम्ही काय खर्च न करणे निवडले याचीच नोंद आहे.",
  goalInputLabel: "लक्ष्य रक्कम (रुपयांत)",
  goalSave: "लक्ष्य जतन करा",
  goalSaved: "लक्ष्य अपडेट झाले.",
  goalInvalid: "₹100 ते ₹10,00,00,000 यांच्यात पूर्ण रक्कम टाका.",
  settingsLanguageHeading: "भाषा",
  settingsLanguageBody:
    "मेनू, कोच ओळी आणि साप्ताहिक सारांश याच भाषेत असतील. आवाज इंग्रजी, हिंदी, मराठी आणि बंगालीमध्ये उपलब्ध आहे.",
  languageSaved: "भाषा अपडेट झाली.",
  settingsVoiceHeading: "आवाजाबद्दल",
  settingsVoiceBody:
    "बोलली जाणारी कोच ओळ Sarvam's latest TTS model वरून AI ने तयार केलेली आहे. आवाज उपलब्ध नसेल तर लिखित ओळ तरीही चालते.",
  settingsResetHeading: "जार रीसेट करा",
  settingsResetBody:
    "या डिव्हाइसवरचा स्थानिक जार आणि पलांच्या पावत्या मिटवतो. तुमची भाषा आणि लक्ष्य कायम राहतात.",
  resetDone: "जार रिकामा. नवी सुरुवात.",

  habitsHeading: "सवयी आणि आठवणी",
  habitsSubline:
    "तुम्ही येथे नोंदवलेल्या आणि Ek Pal मध्ये ज्यावर थांबता त्यावरूनच तयार होते. हे तुमच्या डिव्हाइसवरच राहते.",
  habitsWeekLabel: "गेल्या 7 दिवसांतील ऐच्छिक खर्च",
  habitsWeekDetail: "ऐच्छिक पल: {count} · {kept} वाचले · {paid} दिले",
  habitsWeekEmpty: "या आठवड्यात अजून ऐच्छिक पल नोंदलेले नाहीत.",
  habitsTopCategory: "सर्वांत मोठे कारण: {category} ({count} वेळा थांबले).",
  habitsRepeatLine:
    "या आठवड्यात एकाच दिवशी तुम्ही {merchant} वर {count} वेळांपर्यंत थांबले.",
  habitsSavedLine:
    "या आठवड्यात ऐच्छिक पल सोडून तुम्ही {amount} वाचवले.",
  suggestionsHeading: "इतर पर्याय",
  suggestionsHint:
    "पैसे देण्यापूर्वी विचार करण्यासाठी काही गोष्टी. निवड तुमचीच आहे.",
  suggestionRepeatTitle: "आज {merchant} वर हा तुमचा पल #{count} आहे.",
  suggestionRepeatBody:
    "आज तुम्ही पुन्हा त्याच ठिकाणी आले आहात. थोडा पल थांबणे किंवा घरी साधे काही बनवणे हाही एक पर्याय आहे.",
  suggestionAlreadyOrderedTitle: "आज नोंदवलेले ऐच्छिक खर्च: {count}.",
  suggestionAlreadyOrderedBody:
    "हा आणखी एक ऑर्डर असेल, तर आज एकावर थांबायचे का? पल थांबण्याचा पर्याय अजूनही आहे.",
  suggestionGroceriesTitle: "आज घरी भाज्या असल्याचे तुम्ही नोंदवले आहे.",
  suggestionGroceriesBody:
    "पटकन भाजी खिचडी किंवा भाजीबरोबर चपाती हा एक सोपा पर्याय ठरू शकतो.",
  suggestionGoalTitle: "हे तुमच्या {goal} ध्येयाच्या सुमारे {percent}% आहे.",
  suggestionGoalBody:
    "निर्णय तुमचाच आहे. तुमच्या ध्येयावर याचा काय अर्थ होतो ते पाहा.",
  suggestionsCheckinLabel: "आजचे लक्षात ठेवा:",
  suggestionsMemoryHint:
    "आज भाज्या विकत घेतल्या किंवा घरी स्वयंपाक केला? Ek Pal ला सांगा, ते या डिव्हाइसवर लक्षात ठेवेल.",
  memoryGroceries: "भाज्या/किराणा विकत घेतला",
  memoryHomeCooked: "घरी स्वयंपाक केला",
  memoryOrderedOut: "बाहेरून ऑर्डर केली",
  memorySkippedDelivery: "डिलिव्हरी सोडली",
  memoryNoteKind: "टिप",
  memorySaved: "आजसाठी लक्षात ठेवले.",
  memoryCheckinHeading: "आजचा चेक-इन",
  memoryCheckinHint:
    "आज खरे असेल ते टॅप करा. Ek Pal ते या डिव्हाइसवर लक्षात ठेवेल.",
  memoryAddNoteLabel: "किंवा एक टिप जोडा",
  memoryAddNotePlaceholder: "उदा. घरी पनीर आणि चपात्या आहेत",
  memoryAddNoteButton: "लक्षात ठेवा",
  memoryRememberedHeading: "Ek Pal ला काय आठवते",
  memoryRememberedEmpty: "अजून काहीही आठवत नाही. वर चेक-इन जोडा.",
  memoryForget: "विसरा",
  memoryForgetAria: "ही आठवण विसरा: {label}",
  memoryClearAll: "सर्व आठवणी विसरा",
  memoryClearConfirm:
    "या डिव्हाइसवरील सर्व आठवणी विसरायच्या? तुमचा पल इतिहास आणि जार बदलणार नाहीत.",
  memoryCleared: "आठवणी मिटल्या.",
  memoryStayNote:
    "तुम्ही विसरा किंवा ब्राउझर साफ करेपर्यंत चेक-इन इथे राहतात. जार रीसेटने पल इतिहास वेगळा साफ होतो.",
  suggestionsSnooze: "4 तासांसाठी पुढे ढकला",
  suggestionsTurnOff: "सूचना बंद करा",
  suggestionsTurnOn: "सूचना सुरू करा",
  suggestionsShowNow: "आता दाखवा",
  suggestionsSettingHeading: "बचत सूचना",
  suggestionsSettingBody:
    "तुमच्या स्वतःच्या चेक-इन आणि पॉझ इतिहासावरून ऐच्छिक सूचना. या कधीही पेमेंट थांबवत नाहीत; तुम्ही या पुढे ढकलू किंवा बंद करू शकता.",
  suggestionsSettingOn: "सूचना सुरू आहेत.",
  suggestionsSettingOff: "सूचना बंद आहेत. तुमचा पॉझ प्रवाह आणि आठवणी तरीही काम करतात.",
  suggestionsSnoozed: "{time} पर्यंत सूचना पुढे ढकलल्या आहेत.",
};

const bn: Record<TranslationKey, string> = {
  tagline: "UPI তাৎক্ষণিক। এক পল থামুন।",
  headerNote: "লোকাল-ফার্স্ট · UPI অ্যাক্সেস নেই",
  footerDisclaimer:
    "এটি ব্যাঙ্ক বা পেমেন্ট অ্যাপ নয়। UPI অ্যাক্সেস নেই। জারটি ভার্চুয়াল। ভয়েস AI-এর।",
  footerCredit: "Sarvam Year-End Hackathon-এর জন্য তৈরি।",
  pageTitle: "Ek Pal — পেমেন্টের আগে এক পল থামুন",
  resetJar: "জার খালি করুন",
  resetConfirm:
    "এই ডিভাইসের লোকাল জার ও বিরতির ইতিহাস মুছে ফেলবেন? এটি ফেরানো যাবে না।",
  rulesToggle: "বিরতি কীভাবে কাজ করে",
  rulesIntro:
    "কেনাকাটা পড়ার পরে সহজ নিয়মগুলো প্রয়োগ হয়। একাধিক নিয়ম লাগলে সবচেয়ে লম্বা বিরতিটাই চলে।",
  ruleNeedPlain: "প্রয়োজন → কোনো বিরতি নেই।",
  ruleUnder100Plain: "₹100-এর কমের ইচ্ছা বা অভ্যাস → কোনো বিরতি নেই।",
  rule100to999Plain: "₹100 থেকে ₹999-এর ইচ্ছা বা অভ্যাস → 1 মিনিটের বিরতি।",
  rule1000Plain: "₹1,000 বা তার বেশি ইচ্ছা বা অভ্যাস → 10 মিনিটের বিরতি।",
  ruleLateNightPlain:
    "রাত 9টা থেকে ভোর 2টার মধ্যে ফুড ডেলিভারি → কমপক্ষে 10 মিনিটের বিরতি।",
  ruleOverridePlain:
    "টাইমার শুরুর আগে “এটা প্রয়োজন ছিল” → বিরতি বাতিল।",
  rulesLanguageNote:
    "নিয়ম আপনার ফোনের স্থানীয় সময় দেখে। রাতে ছোট ফুড অর্ডারেও লম্বা বিরতি থাকে।",

  heroTitleA: "পেমেন্টের আগে",
  heroTitleB: "এক পল থামুন।",
  heroSubline:
    "UPI খুব দ্রুত। পরের আবেগি কেনাকাটার আগে এক পল ইচ্ছে করে থামুন।",

  jarTitle: "এক পল জার",
  jarSavedLabel: "এখনও পর্যন্ত বাঁচানো",
  jarOfGoal: "{goal} লক্ষ্যের",
  jarFootnote:
    "এটি সংকল্পের হিসাব, ব্যাঙ্ক অ্যাকাউন্ট নয়। আসল টাকা আপনি নিজেই সঞ্চয়ে রাখুন।",
  jarEmpty: "প্রথম বার ইচ্ছা থামালে প্রথম কয়েন এখানে আসবে।",
  jarFull: "লক্ষ্য পেরোনো হয়েছে। প্রতিটি বিরতিই গণনা হবে।",
  jarAria:
    "সঞ্চয়ের জার {percent}% ভরা: {goal} লক্ষ্যের মধ্যে {amount} তোলা আছে।",
  jarPausedCount: "{count} বার থেমেছেন",
  jarSkippedCount: "{count} বার ছেড়েছেন",

  captureTitle: "আপনি কী কিনতে চলেছেন?",
  captureKicker: "এক পল থামুন",
  captureHint: "লিখুন বা বলুন। একবারে একটি কেনাকাটা।",
  capturePlaceholder: "যেমন: Swiggy পে 480 টাকার অর্ডার",
  captureAria: "আপনার কেনাকাটা ও টাকার পরিমাণ লিখুন",
  tryExample: "উদাহরণ দেখুন",
  exampleSwiggy: "Swiggy ₹480",
  exampleSwiggyText: "Swiggy 480",
  exampleMedicines: "ওষুধ ₹650",
  exampleMedicinesText: "ওষুধ 650",
  micSpeak: "বলুন",
  micStop: "থামুন",
  micAriaIdle: "আপনি কী কিনছেন বলুন",
  micRequesting: "মাইক পরীক্ষা করছি…",
  micListening: "শুনছি… {seconds}সে / 25সে",
  micTranscribing: "লিখে নিচ্ছি…",
  micDenied: "মাইকের অনুমতি বন্ধ আছে। সমস্যা নেই — নিচে লিখুন।",
  micUnavailable: "এখানে গলায় লেখা নেই। আপনি লিখতে পারেন।",
  micNotConfigured: "গলায় লেখা এখনও সেট করা নেই। নিচে লিখুন।",
  micFailed: "আওয়াজ পরিষ্কার আসেনি। আবার চেষ্টা করুন বা লিখুন।",
  micNoSpeech: "কোনো কেনাকাটা শোনা যায়নি। আবার বলুন বা লিখুন।",
  ctaPause: "পেমেন্টের আগে থামুন",
  privacyNote:
    "এটি পেমেন্ট অ্যাপ নয়, শুধু এক পলের বিরতি। আপনার ফোন শুধু বিশ্লেষণের জন্য পাঠানো লেখা বা অডিও ছাড়ে।",
  emptyTextError: "কী কিনছেন বলুন, যেমন “Swiggy 480”।",
  retry: "আবার চেষ্টা করুন",
  amountMissingError: "টাকার পরিমাণ পাওয়া যায়নি। যোগ করুন, যেমন “Swiggy 480”।",
  textTooLongError: "একটু বড় হয়ে গেছে। 500 অক্ষরের মধ্যে রাখুন।",
  invalidInputError:
    "কিছু ঠিক লাগেনি। কেনাকাটা ও টাকার পরিমাণ দেখে আবার চেষ্টা করুন।",
  networkError:
    "সার্ভারে পৌঁছানো যায়নি। আপনার লেখা নিরাপদ — সংযোগ দেখে আবার চেষ্টা করুন।",
  rateLimitError: "এখন অনেক অনুরোধ আসছে। একটু পরে আবার চেষ্টা করুন।",
  genericError: "কিছু একটা গোলমাল হয়েছে। আপনার লেখা নিরাপদ — আবার চেষ্টা করুন।",

  analyzingTitle: "বিরতিটা পড়ে নিচ্ছি…",
  analyzingBody: "দেখছি এটা কী, কত টাকার, আর কী টানছে।",
  analyzingChosen: "আপনি বলেছেন",

  kindNeed: "প্রয়োজন",
  kindWant: "ইচ্ছা",
  kindHabit: "অভ্যাস",
  ruleNeed: "প্রয়োজন — কোনো বিরতি নেই",
  ruleSmallWant: "₹100-এর কম ছোট ইচ্ছা — কোনো বিরতি নেই",
  rulePause60: "₹100 থেকে ₹999-এর ইচ্ছা বা অভ্যাস — 1 মিনিটের বিরতি",
  rulePause600: "₹1,000 বা তার বেশি ইচ্ছা বা অভ্যাস — 10 মিনিটের বিরতি",
  ruleLateNightFood: "রাতের ফুড ডেলিভারি — 10 মিনিটের বিরতি",

  coachNoPauseTitleNeed: "প্রয়োজন। কোনো বিরতি নেই।",
  coachNoPauseTitleSmall: "ছোট ইচ্ছা। আজ কোনো বিরতি নেই।",
  coachNoPauseBodyNeed: "তৈরি হলে এগিয়ে যান। আমি পথে আসব না।",
  coachNoPauseBodySmall: "₹100-এর কমে ছোট আনন্দকে আমি টাইমারে বাঁধব না।",
  coachHeadingReady: "আপনার বিরতি তৈরি।",
  coachHeadingWaiting: "বিরতির সঙ্গে থাকুন।",
  coachRuleHeading: "আপনার ঠিক করা নিয়ম",
  coachReasonHeading: "কী মনে হচ্ছে",
  coachAudioPlay: "বিরতিটা শুনুন",
  coachAudioReplay: "আবার শুনুন",
  coachAudioLoading: "আওয়াজ তৈরি হচ্ছে…",
  coachAudioPlaying: "বলছি…",
  coachAudioUnavailable: "আওয়াজ এখন আসছে না। উপরের লেখাটি আপনার জন্য।",
  coachAudioNotConfigured:
    "এই ডিভাইসে আওয়াজ সেট করা নেই। উপরের লেখা তবুও কাজ করবে।",
  coachFallbackNote: "পড়ার মডেল ব্যস্ত ছিল, তাই এটি সহজ স্থানীয় পাঠ।",
  coachAudioAria: "বলা কোচের লাইনটি শুনুন",
  editPurchase: "কেনাকাটা বদলান",
  coachGoalImpact: "{amount} আপনার {goal} লক্ষ্যের প্রায় {percent}%।",
  coachGoalImpactUnderOne: "{amount} আপনার {goal} লক্ষ্যের 1%-এরও কম।",
  ctaStartPause: "{duration} বিরতি শুরু করুন",
  ctaSkipSave: "ছেড়ে দিন ও {amount} বাঁচান",
  ctaNeedOverride: "এটা প্রয়োজন ছিল",
  overrideHint: "টাইমার শুরুর আগে বিরতি বাতিল করুন।",
  ctaOkayPay: "ঠিক আছে, পেমেন্ট করুন",
  overrideCoachLine:
    "তাহলে এটা প্রয়োজন। কোনো বিরতি নেই — তৈরি হলে এগিয়ে যান।",
  overrideReason: "আপনি বলেছেন এটি প্রয়োজন, তাই বিরতি বাতিল হলো।",
  overrideStamp: "বিরতি বাতিল",

  waitingBody: "কিছুই আটকানো নেই। এই পলটা নিন, তারপর বেছে নিন।",
  waitingComplete: "বিরতি শেষ। সিদ্ধান্ত আপনার।",
  waitingTimeLeftAria: "এই বিরতিতে বাকি সময়: {time}",
  payAnyway: "তবুও পেমেন্ট করুন",
  payAnywayLocked: "পেমেন্ট {time}-এ খুলবে",
  timerLabel: "বাকি সময়",

  sheetTitle: "তবুও নেবেন?",
  sheetBody:
    "আপনার UPI অ্যাপ আপনি নিজেই খুলুন। Ek Pal পেমেন্ট করবে না বা কোনো অ্যাপ খুলবে না।",
  sheetConfirm: "হ্যাঁ, আমি পেমেন্ট করব",
  sheetCancel: "আরেকটু থামি",
  sheetCloseAria: "পেমেন্ট শিট বন্ধ করুন",

  receiptKicker: "বিরতির রসিদ",
  receiptSkippedStamp: "ছেড়ে দিয়ে বাঁচানো",
  receiptPaidStamp: "বিরতির পরে পেমেন্ট",
  receiptNoPauseStamp: "বিরতি ছাড়া",
  receiptSkippedMessage:
    "{amount} আপনার “ভবিষ্যতের আমি” জারে লেখা আছে। পরে চাইলে পেমেন্ট করতে পারেন — আগে আপনি এক পল থামতে বেছেছেন।",
  receiptPaidMessage:
    "লেখা হলো। আপনি থেমেছিলেন এবং তবুও সেটাই বেছেছেন — এটা সচেতন সিদ্ধান্ত।",
  receiptNoPauseMessage: "লেখা হলো। আজ কোনো বিরতির দরকার ছিল না।",
  receiptNumber: "নম্বর {number}",
  receiptRuleLabel: "নিয়ম",
  receiptPauseLabel: "বিরতি",
  receiptTimeLabel: "স্থানীয় সময়",
  receiptNoPauseValue: "কিছুই না",
  receiptJarNote:
    "ভার্চুয়াল জারে লেখা হলো। সুযোগ হলে আসল টাকা আপনি নিজেই সঞ্চয়ে রাখুন।",
  receiptHome: "হোমে ফিরুন",
  receiptSavedChip: "জারে +{amount}",

  durationNone: "বিরতি নেই",
  durationMinutes: "{minutes} মিনিট",
  durationSeconds: "{seconds} সেকেন্ড",
  durationMinutesAdjective: "{minutes} মিনিটের",
  durationSecondsAdjective: "{seconds} সেকেন্ডের",

  savedLabel: "বাঁচানো",
  skippedLabel: "ছেড়ে দেওয়া",
  paidLabel: "বিরতির পরে পেমেন্ট",
  pausedLabel: "থেমেছেন",

  langChangeAria: "ভাষা বদলান",
  navAria: "প্রধান নেভিগেশন",
  navPause: "বিরতি",
  navInsights: "হিসাব",
  navRules: "নিয়ম",

  insightsTitle: "আপনার বিরতিগুলো, এক নজরে।",
  insightsSubline:
    "এই ডিভাইসে আপনি কী না খরচ করার বেছে নিয়েছেন, তার শান্ত এক ঝলক।",
  insightsEmptyTitle: "এখনও কোনো বিরতি লেখা হয়নি।",
  insightsEmptyBody:
    "কেনাকাটার আগে থামুন, তারপর সেটা ছেড়ে দিন — আপনার জার আর এই পাতা ভরতে শুরু করবে।",
  insightsEmptyCta: "এক পল শুরু করুন",
  insightsGoalHeading: "লক্ষ্যের অগ্রগতি",
  insightsGoalOf: "{goal}-এর {percent}%",
  insightsRemaining: "{amount} বাকি",
  insightsStatsHeading: "হিসাব",
  insightsSkipRate: "ছেড়ে দেওয়ার হার",
  insightsTopTrigger: "প্রধান কারণ",
  insightsTopTriggerNone: "এখনও কিছু ছাড়া হয়নি",
  insightsRecapHeading: "গত 7 দিন",
  insightsRecapEmpty: "গত 7 দিনে এখনও কোনো বিরতি নেই।",
  insightsRecapSentence:
    "গত 7 দিন: {paused} বার থেমেছেন, {skipped} বার ছেড়েছেন, জারে {amount} লেখা আছে।",
  insightsRecapTopTrigger: "সবচেয়ে বেশি ছাড়া: {category}।",
  insightsRecapPlay: "সারসংক্ষেপ শুনুন",
  insightsRecapAria: "সাপ্তাহিক ভয়েস সারসংক্ষেপ শুনুন",
  insightsRecapTapToPlay: "সারসংক্ষেপ তৈরি — শুনতে ট্যাপ করুন।",

  categoryFoodDelivery: "ফুড ডেলিভারি",
  categoryQuickCommerce: "কুইক কমার্স",
  categoryCafe: "ক্যাফে",
  categoryGroceries: "মুদি বাজার",
  categoryShopping: "কেনাকাটা",
  categoryEntertainment: "বিনোদন",
  categoryTravel: "ভ্রমণ",
  categoryHealth: "স্বাস্থ্য",
  categoryBills: "বিল",
  categoryOther: "অন্যান্য",

  rulesKicker: "নিয়ম ও সেটিংস",
  rulesTitle: "আপনার বিরতি, আপনার মতো করে।",
  rulesSubline:
    "ডিফল্ট নিয়ম সহজই থাকে। আপনার লক্ষ্য, ভাষা আর এই ডিভাইসে কী থাকবে তা বেছে নিন।",
  goalHeading: "সঞ্চয়ের লক্ষ্য",
  goalBody:
    "একটা লক্ষ্য যেদিকে এগোবেন। জার তবুও শুধুই হিসাব — আপনি কী না খরচ করার বেছে নিয়েছেন।",
  goalInputLabel: "লক্ষ্যের পরিমাণ (টাকায়)",
  goalSave: "লক্ষ্য সংরক্ষণ করুন",
  goalSaved: "লক্ষ্য আপডেট হয়েছে।",
  goalInvalid:
    "₹100 থেকে ₹10,00,00,000-এর মধ্যে পূর্ণ সংখ্যায় টাকার পরিমাণ লিখুন।",
  settingsLanguageHeading: "ভাষা",
  settingsLanguageBody:
    "মেনু, কোচের লাইন আর সাপ্তাহিক সারসংক্ষেপ এই ভাষাতেই হবে। ভয়েস ইংরেজি, হিন্দি, মারাঠি ও বাংলায় পাওয়া যায়।",
  languageSaved: "ভাষা আপডেট হয়েছে।",
  settingsVoiceHeading: "ভয়েস সম্পর্কে",
  settingsVoiceBody:
    "বলার মতো কোচের লাইনটি Sarvam's latest TTS model দিয়ে AI-তে তৈরি। ভয়েস না এলে লেখা লাইনটি তবুও কাজ করে।",
  settingsResetHeading: "জার রিসেট করুন",
  settingsResetBody:
    "এই ডিভাইসের লোকাল জার ও বিরতির রসিদ মুছে দেয়। আপনার ভাষা ও লক্ষ্য থেকে যায়।",
  resetDone: "জার খালি। নতুন শুরু।",

  habitsHeading: "অভ্যাস ও স্মৃতি",
  habitsSubline:
    "আপনি এখানে যা লিখবেন আর Ek Pal-এ যেখানে থামবেন, শুধু তা থেকেই তৈরি। এটা আপনার ডিভাইসেই থাকে।",
  habitsWeekLabel: "গত ৭ দিনের ঐচ্ছিক খরচ",
  habitsWeekDetail: "ঐচ্ছিক বিরতি: {count} · {kept} রাখা · {paid} দেওয়া",
  habitsWeekEmpty: "এই সপ্তাহে এখনো কোনো ঐচ্ছিক বিরতি নেই।",
  habitsTopCategory: "সবচেয়ে বড় কারণ: {category} ({count} বার থেমেছেন)।",
  habitsRepeatLine:
    "এই সপ্তাহে একই দিনে আপনি {merchant}-এ {count} বার পর্যন্ত থেমেছেন।",
  habitsSavedLine:
    "এই সপ্তাহে ঐচ্ছিক বিরতি ছেড়ে আপনি {amount} রেখেছেন।",
  suggestionsHeading: "অন্য বিকল্প",
  suggestionsHint:
    "পেমেন্টের আগে ভাবার মতো কিছু। বেছে নেওয়ার স্বাধীনতা আপনারই।",
  suggestionRepeatTitle: "আজ {merchant}-এ এটা আপনার বিরতি #{count}।",
  suggestionRepeatBody:
    "আজ আপনি আবার একই জায়গায় ফিরেছেন। একটু থামা বা ঘরে সহজ কিছু বানানোও একটা বিকল্প।",
  suggestionAlreadyOrderedTitle: "আজ লিখিত ঐচ্ছিক খরচ: {count}।",
  suggestionAlreadyOrderedBody:
    "এটা আরেকটা অর্ডার হলে, আজ একটাতেই থামবেন? থামার বিকল্প এখনো আছে।",
  suggestionGroceriesTitle: "আজ ঘরে সবজি আছে বলে লিখেছেন।",
  suggestionGroceriesBody:
    "তাড়াতাড়ি সবজি খিচুড়ি বা সবজির সঙ্গে রুটি একটা সহজ বিকল্প হতে পারে।",
  suggestionGoalTitle: "এটা আপনার {goal} লক্ষ্যের প্রায় {percent}%।",
  suggestionGoalBody:
    "সিদ্ধান্ত তবু আপনারই। আপনার লক্ষ্যে এর অর্থ কী, দেখে নিন।",
  suggestionsCheckinLabel: "আজকের কথা মনে রাখুন:",
  suggestionsMemoryHint:
    "আজ সবজি কিনেছেন বা ঘরে রান্না করেছেন? Ek Pal-কে বলুন, এটা এই ডিভাইসে মনে রাখবে।",
  memoryGroceries: "সবজি/মুদি কিনেছি",
  memoryHomeCooked: "ঘরে রান্না করেছি",
  memoryOrderedOut: "বাইরে থেকে অর্ডার করেছি",
  memorySkippedDelivery: "ডেলিভারি ছেড়েছি",
  memoryNoteKind: "নোট",
  memorySaved: "আজকের জন্য মনে রাখা হয়েছে।",
  memoryCheckinHeading: "আজকের চেক-ইন",
  memoryCheckinHint:
    "আজ যা সত্য তা ট্যাপ করুন। Ek Pal এটা এই ডিভাইসে মনে রাখবে।",
  memoryAddNoteLabel: "বা একটা নোট যোগ করুন",
  memoryAddNotePlaceholder: "যেমন ঘরে পনির আর রুটি আছে",
  memoryAddNoteButton: "মনে রাখুন",
  memoryRememberedHeading: "Ek Pal কী মনে রেখেছে",
  memoryRememberedEmpty: "এখনো কিছু মনে নেই। উপরে চেক-ইন যোগ করুন।",
  memoryForget: "ভুলে যান",
  memoryForgetAria: "এই স্মৃতি ভুলে যান: {label}",
  memoryClearAll: "সব স্মৃতি ভুলে যান",
  memoryClearConfirm:
    "এই ডিভাইসের সব স্মৃতি ভুলে যাবেন? আপনার বিরতির ইতিহাস ও জার বদলাবে না।",
  memoryCleared: "স্মৃতি মুছে গেছে।",
  memoryStayNote:
    "আপনি না ভোলা পর্যন্ত বা ব্রাউজার পরিষ্কার না করা পর্যন্ত চেক-ইন এখানে থাকে। জার রিসেট আলাদাভাবে বিরতির ইতিহাস মুছে দেয়।",
  suggestionsSnooze: "4 ঘণ্টার জন্য স্নুজ করুন",
  suggestionsTurnOff: "পরামর্শ বন্ধ করুন",
  suggestionsTurnOn: "পরামর্শ চালু করুন",
  suggestionsShowNow: "এখনই দেখান",
  suggestionsSettingHeading: "সঞ্চয়ের পরামর্শ",
  suggestionsSettingBody:
    "আপনার নিজের চেক-ইন ও পজ ইতিহাস থেকে ঐচ্ছিক পরামর্শ। এগুলো কখনও পেমেন্ট আটকায় না; আপনি স্নুজ বা বন্ধ করতে পারেন।",
  suggestionsSettingOn: "পরামর্শ চালু আছে।",
  suggestionsSettingOff: "পরামর্শ বন্ধ আছে। আপনার পজ ফ্লো ও স্মৃতি তবুও কাজ করে।",
  suggestionsSnoozed: "{time} পর্যন্ত পরামর্শ স্নুজ করা আছে।",
};

const dictionaries: Record<Language, Record<TranslationKey, string>> = {
  en,
  hi,
  mr,
  bn,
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

export function languageLocale(language: Language): string {
  return (
    LANGUAGE_OPTIONS.find((option) => option.code === language)?.locale ??
    "en-IN"
  );
}

export function languageNativeName(language: Language): string {
  return (
    LANGUAGE_OPTIONS.find((option) => option.code === language)?.nativeName ??
    "English"
  );
}

const CATEGORY_KEYS: Record<Category, TranslationKey> = {
  food_delivery: "categoryFoodDelivery",
  quick_commerce: "categoryQuickCommerce",
  cafe: "categoryCafe",
  groceries: "categoryGroceries",
  shopping: "categoryShopping",
  entertainment: "categoryEntertainment",
  travel: "categoryTravel",
  health: "categoryHealth",
  bills: "categoryBills",
  other: "categoryOther",
};

export function categoryLabel(language: Language, category: string): string {
  const key = CATEGORY_KEYS[category as Category];
  return translate(language, key ?? "categoryOther");
}

export const RULE_PLAIN_KEYS: readonly TranslationKey[] = [
  "ruleNeedPlain",
  "ruleUnder100Plain",
  "rule100to999Plain",
  "rule1000Plain",
  "ruleLateNightPlain",
  "ruleOverridePlain",
];
