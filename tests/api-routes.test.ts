import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as coachPOST } from "@/app/api/coach/route";
import { POST as transcribePOST } from "@/app/api/transcribe/route";
import { POST as voicePOST } from "@/app/api/voice/route";

type FetchFn = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

const ENV_KEYS = [
  "SARVAM_API_KEY",
  "SARVAM_CHAT_MODEL",
  "SARVAM_TTS_MODEL",
  "SARVAM_TTS_SPEAKER",
  "SARVAM_TTS_LANGUAGE",
  "SARVAM_DICTATE_LANGUAGE",
  "SARVAM_TTS_TIMEOUT_MS",
  "SARVAM_TTS_MAX_TEXT_CHARS",
  "SARVAM_TTS_FALLBACK_MODEL",
  "SARVAM_TTS_SPEAKER_EN",
  "SARVAM_TTS_SPEAKER_HI",
  "SARVAM_TTS_SPEAKER_MR",
  "SARVAM_TTS_SPEAKER_BN",
  "SARVAM_TTS_FALLBACK_SPEAKER_EN",
  "SARVAM_TTS_FALLBACK_SPEAKER_HI",
  "SARVAM_TTS_FALLBACK_SPEAKER_MR",
  "SARVAM_TTS_FALLBACK_SPEAKER_BN",
] as const;

const validExtraction = {
  merchant: "Swiggy",
  amountPaise: 48_000,
  category: "food_delivery",
  kind: "want",
  reason: "A late-night want.",
  coachLine: "This looks like a want, and that's okay.",
  confidence: 0.92,
};

function jsonResponse(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

function stubFetch(
  impl: FetchFn = async () => {
    throw new Error("Unexpected live fetch in a unit test");
  },
) {
  const mock = vi.fn<FetchFn>(impl);
  vi.stubGlobal("fetch", mock);
  return mock;
}

function chatReply(content: string | object): Response {
  return jsonResponse({
    id: "chatcmpl-test",
    choices: [
      {
        finish_reason: "stop",
        index: 0,
        message: {
          role: "assistant",
          content: typeof content === "string" ? content : JSON.stringify(content),
        },
      },
    ],
  });
}

function coachRequest(body: unknown): Request {
  return new Request("http://localhost/api/coach", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function voiceRequest(body: unknown): Request {
  return new Request("http://localhost/api/voice", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function audioForm(
  language = "en",
  type = "audio/webm",
): FormData {
  const bytes = new Uint8Array([1, 2, 3, 4]);
  const form = new FormData();
  form.append("file", new File([bytes], "voice-clip.webm", { type }));
  form.append("language", language);
  return form;
}

function transcribeRequest(form: FormData): Request {
  return new Request("http://localhost/api/transcribe", {
    method: "POST",
    body: form,
  });
}

function firstCall(mock: ReturnType<typeof stubFetch>) {
  const call = mock.mock.calls.at(0);
  if (!call) throw new Error("Expected a mocked upstream call");
  return call;
}

beforeEach(() => {
  for (const key of ENV_KEYS) vi.stubEnv(key, "");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/coach", () => {
  it("uses the deterministic fallback without a key and never calls upstream", async () => {
    const fetchMock = stubFetch();
    const response = await coachPOST(
      coachRequest({
        text: "Swiggy 480",
        language: "en",
        localHour: 14,
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(body).toMatchObject({
      merchant: "Swiggy",
      amountPaise: 48_000,
      category: "food_delivery",
      kind: "want",
      pauseSeconds: 60,
      ruleId: "pause_60",
      usedFallback: true,
      goalImpactPct: 10,
      language: "en",
    });
    expect(body.coachLine).toContain("You set a 1-minute pause");
    expect(body.coachLine.length).toBeLessThanOrEqual(500);
  });

  it("uses the mocked Sarvam 105B result, then applies the rule engine", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_CHAT_MODEL", "test-chat-model");
    const fetchMock = stubFetch(async () => chatReply(validExtraction));

    const response = await coachPOST(
      coachRequest({
        text: "Swiggy pe 480 ka order",
        language: "en",
        localHour: 22,
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(body).toMatchObject({
      merchant: "Swiggy",
      amountPaise: 48_000,
      pauseSeconds: 600,
      ruleId: "late_night_food",
      usedFallback: false,
      warning: null,
      confidence: 0.92,
      goalImpactPct: 10,
    });
    expect(body.coachLine).toBe(
      "This looks like a want, and that's okay. You set a 10-minute pause for late-night food; ₹480 is about 10% of your ₹5,000 goal.",
    );

    const [url, init] = firstCall(fetchMock);
    expect(url).toBe("https://api.sarvam.ai/v2/chat/completions");
    expect(init?.method).toBe("POST");
    const headers = init?.headers as Record<string, string>;
    expect(headers["api-subscription-key"]).toBe("test-key");
    const sent = JSON.parse(String(init?.body)) as {
      model: string;
      max_tokens: number;
      temperature: number;
      messages: { role: string; content: string }[];
    };
    expect(sent.model).toBe("test-chat-model");
    expect(sent.max_tokens).toBe(400);
    expect(sent.temperature).toBeCloseTo(0.2);
    expect(sent.messages[0]?.role).toBe("system");
    expect(sent.messages[0]?.content).toContain("Do not compute the pause");
    expect(sent.messages[1]?.content).toContain("Swiggy pe 480 ka order");
    expect(sent.messages[1]?.content).toContain('"localHour":22');
    expect(sent.messages[1]?.content).not.toContain("test-key");
  });

  it("repairs invalid JSON once and succeeds on the second completion", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_CHAT_MODEL", "test-chat-model");
    const fetchMock = stubFetch(async () =>
      fetchMock.mock.calls.length === 1
        ? chatReply("not valid json")
        : chatReply(validExtraction),
    );

    const response = await coachPOST(
      coachRequest({ text: "Swiggy 480", language: "en", localHour: 14 }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(body).toMatchObject({
      pauseSeconds: 60,
      usedFallback: false,
      ruleId: "pause_60",
    });
    const second = fetchMock.mock.calls[1];
    const secondBody = JSON.parse(String(second?.[1]?.body)) as {
      messages: { role: string; content: string }[];
    };
    expect(secondBody.messages.at(-1)).toMatchObject({ role: "user" });
    expect(secondBody.messages.at(-1)?.content).toContain(
      "Return ONLY the corrected JSON object",
    );
  });

  it("asks for Marathi/Bengali in native script and composes the rule clause in that language", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_CHAT_MODEL", "test-chat-model");
    const fetchMock = stubFetch(async () =>
      chatReply({
        merchant: "সুইগি",
        amountPaise: 48_000,
        category: "food_delivery",
        kind: "want",
        reason: "এটি একটি ইচ্ছা, প্রয়োজনের চেয়ে বেশি।",
        coachLine: "এটা একটা ইচ্ছা, আর তাতে কোনো দোষ নেই।",
        confidence: 0.9,
      }),
    );

    const response = await coachPOST(
      coachRequest({
        text: "Swiggy 480",
        language: "bn",
        localHour: 14,
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      language: "bn",
      pauseSeconds: 60,
      ruleId: "pause_60",
      usedFallback: false,
      amountPaise: 48_000,
    });
    expect(body.coachLine).toContain("আপনি 1 মিনিটের বিরতি ঠিক করেছেন;");
    expect(body.coachLine).toContain("₹480 আপনার ₹5,000 লক্ষ্যের প্রায় 10%।");
    expect(body.coachLine).toMatch(/[\u0980-\u09FF]/);

    const sent = JSON.parse(String(firstCall(fetchMock)[1]?.body)) as {
      messages: { role: string; content: string }[];
    };
    expect(sent.messages[0]?.content).toContain(
      "Bengali, written in Bengali script",
    );
    expect(sent.messages[1]?.content).toContain('"uiLanguage":"Bengali"');
    expect(sent.messages[1]?.content).not.toContain("test-key");
  });

  it("writes a Marathi fallback reading without a key", async () => {
    const fetchMock = stubFetch();
    const response = await coachPOST(
      coachRequest({ text: "Swiggy 480", language: "mr", localHour: 14 }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(body).toMatchObject({
      language: "mr",
      usedFallback: true,
      pauseSeconds: 60,
      ruleId: "pause_60",
    });
    expect(body.coachLine).toContain("तुम्ही 1 मिनिटाचा पल ठरवला आहे");
    expect(body.coachLine).toMatch(/[\u0900-\u097F]/);
  });

  it("uses the deterministic fallback after two unusable model replies", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_CHAT_MODEL", "test-chat-model");
    const fetchMock = stubFetch(async () => chatReply('{"merchant":"Swiggy"}'));

    const response = await coachPOST(
      coachRequest({ text: "Swiggy 480", language: "en", localHour: 14 }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(body).toMatchObject({
      usedFallback: true,
      pauseSeconds: 60,
      amountPaise: 48_000,
    });
    expect(body.warning).toContain("deterministic reader");
  });

  it("returns AMOUNT_MISSING instead of inventing an amount", async () => {
    const fetchMock = stubFetch();
    const response = await coachPOST(
      coachRequest({ text: "Swiggy", language: "en", localHour: 14 }),
    );
    const body = await response.json();

    expect(response.status).toBe(422);
    expect(body).toMatchObject({
      error: { code: "AMOUNT_MISSING", retryable: false },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns AMOUNT_MISSING when the model itself refuses to guess", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_CHAT_MODEL", "test-chat-model");
    stubFetch(async () => chatReply({ ...validExtraction, amountPaise: null }));

    const response = await coachPOST(
      coachRequest({ text: "Swiggy", language: "en", localHour: 14 }),
    );
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({
      error: { code: "AMOUNT_MISSING" },
    });
  });

  it("validates the request body", async () => {
    const fetchMock = stubFetch();
    const empty = await coachPOST(
      coachRequest({ text: "   ", language: "en", localHour: 14 }),
    );
    expect(empty.status).toBe(400);
    expect(await empty.json()).toMatchObject({
      error: { code: "INVALID_INPUT" },
    });

    const badHour = await coachPOST(
      coachRequest({ text: "Swiggy 480", language: "en", localHour: 24 }),
    );
    expect(badHour.status).toBe(400);

    const badJson = await coachPOST(
      new Request("http://localhost/api/coach", {
        method: "POST",
        body: "not json",
      }),
    );
    expect(badJson.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("POST /api/transcribe", () => {
  it("returns a clean 503 when the API key is missing, without reading credits", async () => {
    const fetchMock = stubFetch();
    const response = await transcribePOST(transcribeRequest(audioForm()));
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toMatchObject({
      error: { code: "SARVAM_NOT_CONFIGURED", retryable: false },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("uploads the clip as multipart to Dictate and returns cleaned text", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    const fetchMock = stubFetch(async () =>
      jsonResponse(
        {
          request_id: "dictate-req-1",
          model: "test-dictate-snapshot",
          transcript: "swiggy pe 480 ka order",
          text: "Swiggy pe 480 ka order",
          language_code: "en-IN",
          corrections: [],
          degraded: null,
          usage: { audio_duration_s: 2.1, words: 5 },
        },
        200,
        { "x-request-id": "header-req-1" },
      ),
    );

    const response = await transcribePOST(
      transcribeRequest(audioForm("en", "audio/webm;codecs=opus")),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      text: "Swiggy pe 480 ka order",
      degraded: null,
      requestId: "dictate-req-1",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = firstCall(fetchMock);
    expect(url).toBe("https://api.sarvam.ai/v2/dictate");
    expect(init?.method).toBe("POST");
    const headers = init?.headers as Record<string, string>;
    expect(headers["api-subscription-key"]).toBe("test-key");
    expect(headers["Content-Type"]).toBeUndefined();
    expect(init?.body).toBeInstanceOf(FormData);

    const sent = init?.body as FormData;
    expect(sent.get("language_code")).toBe("en-IN");
    expect(sent.get("mode")).toBe("codemix");
    expect(sent.get("file")).toBeInstanceOf(File);
    const vocabulary = JSON.parse(String(sent.get("vocabulary"))) as {
      word: string;
    }[];
    expect(vocabulary.some((entry) => entry.word === "Swiggy")).toBe(true);
  });

  it("sends hi-IN for Hindi dictation", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    const fetchMock = stubFetch(async () =>
      jsonResponse({ request_id: "r2", text: "स्विगी पे 480 का ऑर्डर", degraded: null }),
    );
    const response = await transcribePOST(
      transcribeRequest(audioForm("hi", "audio/mp4")),
    );
    expect(response.status).toBe(200);
    const sent = firstCall(fetchMock)[1]?.body as FormData;
    expect(sent.get("language_code")).toBe("hi-IN");
  });

  it.each([
    ["mr", "mr-IN"],
    ["bn", "bn-IN"],
  ] as const)(
    "sends the right Dictate language code for %s",
    async (language, expectedCode) => {
      vi.stubEnv("SARVAM_API_KEY", "test-key");
      const fetchMock = stubFetch(async () =>
        jsonResponse({
          request_id: "r-lang",
          text: "test transcript",
          degraded: null,
        }),
      );
      const response = await transcribePOST(
        transcribeRequest(audioForm(language, "audio/webm")),
      );
      expect(response.status).toBe(200);
      const sent = firstCall(fetchMock)[1]?.body as FormData;
      expect(sent.get("language_code")).toBe(expectedCode);
    },
  );

  it("rejects unsupported audio and missing fields before calling upstream", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    const fetchMock = stubFetch();

    const wrongType = await transcribePOST(
      transcribeRequest(audioForm("en", "application/pdf")),
    );
    expect(wrongType.status).toBe(415);
    expect(await wrongType.json()).toMatchObject({
      error: { code: "UNSUPPORTED_AUDIO" },
    });

    const wrongLanguage = await transcribePOST(
      transcribeRequest(audioForm("fr", "audio/webm")),
    );
    expect(wrongLanguage.status).toBe(400);

    const noFileForm = new FormData();
    noFileForm.append("language", "en");
    const noFile = await transcribePOST(transcribeRequest(noFileForm));
    expect(noFile.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns NO_SPEECH when Dictate hears only silence or noise", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    stubFetch(async () =>
      jsonResponse({ request_id: "r3", transcript: "", text: "", degraded: null }),
    );
    const response = await transcribePOST(transcribeRequest(audioForm()));
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({
      error: { code: "NO_SPEECH" },
    });
  });
});

describe("POST /api/voice", () => {
  const audioBase64 = Buffer.from("RIFF-fake-wav-for-tests").toString("base64");

  it("returns a clean 503 when the key or preview model is not configured", async () => {
    const fetchMock = stubFetch();
    const noKey = await voicePOST(
      voiceRequest({ text: "Take one pause.", language: "en" }),
    );
    expect(noKey.status).toBe(503);
    expect(await noKey.json()).toMatchObject({
      error: { code: "SARVAM_NOT_CONFIGURED", retryable: false },
    });

    vi.stubEnv("SARVAM_API_KEY", "test-key");
    const noModel = await voicePOST(
      voiceRequest({ text: "Take one pause.", language: "en" }),
    );
    expect(noModel.status).toBe(503);
    expect(await noModel.json()).toMatchObject({
      error: { code: "VOICE_NOT_CONFIGURED", retryable: false },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("calls the preview model from env and returns base64 audio + request metadata", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_TTS_MODEL", "test-latest-tts");
    vi.stubEnv("SARVAM_TTS_SPEAKER_EN", "test-voice-en");
    const fetchMock = stubFetch(async () =>
      jsonResponse(
        { request_id: "tts-req-1", audios: [audioBase64] },
        200,
        { "x-request-id": "tts-header-1" },
      ),
    );

    const response = await voicePOST(
      voiceRequest({
        text: "This looks like a want. You set a 1-minute pause.",
        language: "en",
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      audioBase64,
      mimeType: "audio/wav",
      warnings: [],
      requestId: "tts-req-1",
      modelTier: "latest",
    });
    expect(typeof body.latencyMs).toBe("number");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = firstCall(fetchMock);
    expect(url).toBe("https://api.sarvam.ai/text-to-speech");
    expect(init?.method).toBe("POST");
    const headers = init?.headers as Record<string, string>;
    expect(headers["api-subscription-key"]).toBe("test-key");
    const sent = JSON.parse(String(init?.body)) as Record<string, unknown>;
    expect(sent).toEqual({
      text: "This looks like a want. You set a 1-minute pause.",
      language_code: "en-IN",
      model: "test-latest-tts",
      speaker: "test-voice-en",
    });
  });

  it("omits speaker when no verified speaker is configured and uses hi-IN for Hindi", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_TTS_MODEL", "test-latest-tts");
    const fetchMock = stubFetch(async () =>
      jsonResponse({ request_id: "tts-req-hi", audios: [audioBase64] }),
    );

    const response = await voicePOST(
      voiceRequest({ text: "एक पल रुकिए।", language: "hi" }),
    );
    expect(response.status).toBe(200);
    const sent = JSON.parse(String(firstCall(fetchMock)[1]?.body)) as Record<
      string,
      unknown
    >;
    expect(sent.language_code).toBe("hi-IN");
    expect(sent).not.toHaveProperty("speaker");
  });

  it("passes through upstream TTS warnings and request metadata", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_TTS_MODEL", "test-latest-tts");
    vi.stubEnv("SARVAM_TTS_SPEAKER_EN", "test-voice-en");
    const upstreamWarnings = [
      "An unsupported emotion tag was replaced.",
      "Part of the audio could not be quality-checked.",
    ];
    const fetchMock = stubFetch(async () =>
      jsonResponse({
        request_id: "tts-warn-1",
        audios: [audioBase64],
        warnings: upstreamWarnings,
      }),
    );

    const response = await voicePOST(
      voiceRequest({
        text: "<happy>One pause is a win.</happy>",
        language: "en",
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.warnings).toEqual(upstreamWarnings);
    expect(body.requestId).toBe("tts-warn-1");
    expect(body.modelTier).toBe("latest");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("uses SARVAM_TTS_SPEAKER and SARVAM_TTS_LANGUAGE for English requests", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_TTS_MODEL", "test-latest-tts");
    vi.stubEnv("SARVAM_TTS_SPEAKER", "test-default-voice");
    vi.stubEnv("SARVAM_TTS_LANGUAGE", "en-IN");
    const fetchMock = stubFetch(async () =>
      jsonResponse({ request_id: "tts-env-default", audios: [audioBase64] }),
    );

    const response = await voicePOST(
      voiceRequest({ text: "Take one pause.", language: "en" }),
    );
    expect(response.status).toBe(200);
    const sent = JSON.parse(String(firstCall(fetchMock)[1]?.body)) as Record<
      string,
      unknown
    >;
    expect(sent).toMatchObject({
      language_code: "en-IN",
      speaker: "test-default-voice",
    });
  });

  it("uses per-language speakers and native language codes for Marathi and Bengali", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_TTS_MODEL", "test-latest-tts");
    vi.stubEnv("SARVAM_TTS_SPEAKER", "test-default-voice");
    vi.stubEnv("SARVAM_TTS_SPEAKER_MR", "test-marathi-voice");
    vi.stubEnv("SARVAM_TTS_SPEAKER_BN", "test-bengali-voice");
    const fetchMock = stubFetch(async () =>
      jsonResponse({ request_id: "tts-lang", audios: [audioBase64] }),
    );

    const mr = await voicePOST(
      voiceRequest({ text: "तुमचा पल तयार आहे.", language: "mr" }),
    );
    expect(mr.status).toBe(200);
    expect(
      JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)),
    ).toMatchObject({
      language_code: "mr-IN",
      speaker: "test-marathi-voice",
    });

    const bn = await voicePOST(
      voiceRequest({ text: "আপনার বিরতি তৈরি।", language: "bn" }),
    );
    expect(bn.status).toBe(200);
    expect(
      JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body)),
    ).toMatchObject({
      language_code: "bn-IN",
      speaker: "test-bengali-voice",
    });
  });

  it("does not reuse the generic English speaker for Marathi when its own speaker is unset", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_TTS_MODEL", "test-latest-tts");
    vi.stubEnv("SARVAM_TTS_SPEAKER", "test-default-voice");
    const fetchMock = stubFetch(async () =>
      jsonResponse({ request_id: "tts-no-mr", audios: [audioBase64] }),
    );
    const response = await voicePOST(
      voiceRequest({ text: "तुमचा पल तयार आहे.", language: "mr" }),
    );
    expect(response.status).toBe(200);
    const sent = JSON.parse(
      String(fetchMock.mock.calls[0]?.[1]?.body),
    ) as Record<string, unknown>;
    expect(sent.language_code).toBe("mr-IN");
    expect(sent).not.toHaveProperty("speaker");
  });

  it("falls back once to the stable model on 422 and reports a warning", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_TTS_MODEL", "test-latest-tts");
    vi.stubEnv("SARVAM_TTS_FALLBACK_MODEL", "test-stable-tts");
    const fetchMock = stubFetch(async () =>
      fetchMock.mock.calls.length === 1
        ? jsonResponse({ error: { message: "preview overloaded" } }, 422)
        : jsonResponse({ request_id: "tts-fallback-1", audios: [audioBase64] }),
    );

    const response = await voicePOST(
      voiceRequest({ text: "Take one pause.", language: "en" }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(body).toMatchObject({
      audioBase64,
      modelTier: "fallback",
      requestId: "tts-fallback-1",
    });
    expect(body.warnings).toHaveLength(1);
    expect(body.warnings[0]).toContain("stable fallback");

    const secondSent = JSON.parse(
      String(fetchMock.mock.calls[1]?.[1]?.body),
    ) as Record<string, unknown>;
    expect(secondSent.model).toBe("test-stable-tts");
    expect(secondSent).not.toHaveProperty("speaker");
  });

  it("does not fall back on an auth failure and returns a typed error", async () => {
    vi.stubEnv("SARVAM_API_KEY", "bad-key");
    vi.stubEnv("SARVAM_TTS_MODEL", "test-latest-tts");
    vi.stubEnv("SARVAM_TTS_FALLBACK_MODEL", "test-stable-tts");
    const fetchMock = stubFetch(async () => jsonResponse({}, 403));

    const response = await voicePOST(
      voiceRequest({ text: "Take one pause.", language: "en" }),
    );
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({
      error: { code: "UPSTREAM_AUTH", retryable: false },
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns a typed error after the fallback attempt also fails", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_TTS_MODEL", "test-latest-tts");
    vi.stubEnv("SARVAM_TTS_FALLBACK_MODEL", "test-stable-tts");
    const fetchMock = stubFetch(async () => jsonResponse({}, 500));

    const response = await voicePOST(
      voiceRequest({ text: "Take one pause.", language: "en" }),
    );
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      error: { code: "UPSTREAM_UNAVAILABLE", retryable: true },
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("validates the text length and body", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_TTS_MODEL", "test-latest-tts");
    const fetchMock = stubFetch();

    const tooLong = await voicePOST(
      voiceRequest({ text: "a".repeat(501), language: "en" }),
    );
    expect(tooLong.status).toBe(400);
    expect(await tooLong.json()).toMatchObject({
      error: { code: "INVALID_INPUT" },
    });

    const badLanguage = await voicePOST(
      voiceRequest({ text: "Take one pause.", language: "de" }),
    );
    expect(badLanguage.status).toBe(400);

    const blank = await voicePOST(
      voiceRequest({ text: "   ", language: "en" }),
    );
    expect(blank.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("enforces SARVAM_TTS_MAX_TEXT_CHARS before calling upstream", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key");
    vi.stubEnv("SARVAM_TTS_MODEL", "test-latest-tts");
    vi.stubEnv("SARVAM_TTS_MAX_TEXT_CHARS", "10");
    const fetchMock = stubFetch();

    const response = await voicePOST(
      voiceRequest({ text: "12345678901", language: "en" }),
    );
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({
      error: { code: "TEXT_TOO_LONG", retryable: false },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
