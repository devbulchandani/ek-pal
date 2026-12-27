import { z } from "zod";
import {
  languageLocale,
  translate,
  type TranslationKey,
} from "@/lib/i18n";
import type { StorageLike } from "@/lib/storage";
import type { Language } from "@/lib/types";

export const MEMORY_STORAGE_KEY = "ekpal.memory.v1";
export const MEMORY_RETENTION_DAYS = 90;
export const MEMORY_MAX_EVENTS = 200;
export const MEMORY_RETENTION_MS = MEMORY_RETENTION_DAYS * 24 * 60 * 60 * 1000;

export const MEMORY_KINDS = [
  "groceries",
  "home_cooked",
  "ordered_out",
  "skipped_delivery",
  "note",
] as const;
export const MemoryKindSchema = z.enum(MEMORY_KINDS);
export type MemoryKind = z.infer<typeof MemoryKindSchema>;

export const MemoryEventSchema = z.object({
  id: z.string().min(8).max(80),
  kind: MemoryKindSchema,
  occurredAt: z.iso.datetime(),
  note: z.string().trim().min(1).max(160).optional(),
});
export type MemoryEvent = z.infer<typeof MemoryEventSchema>;

export const MemoryStateSchema = z.object({
  version: z.literal(1),
  events: z.array(MemoryEventSchema).max(MEMORY_MAX_EVENTS),
});
export type MemoryState = z.infer<typeof MemoryStateSchema>;

export interface MemoryEventInput {
  kind: MemoryKind;
  note?: string;
}

export function createInitialMemoryState(): MemoryState {
  return { version: 1, events: [] };
}

function browserStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Newest first; malformed timestamps stay at the end rather than crashing. */
export function sortMemoryEvents(
  events: readonly MemoryEvent[],
): MemoryEvent[] {
  return events
    .map((event, index) => ({ event, index, ts: Date.parse(event.occurredAt) }))
    .sort((a, b) => {
      const aBad = !Number.isFinite(a.ts);
      const bBad = !Number.isFinite(b.ts);
      if (aBad !== bBad) return aBad ? 1 : -1;
      if (!aBad && a.ts !== b.ts) return b.ts - a.ts;
      return a.index - b.index;
    })
    .map((item) => item.event);
}

/** Keep only events inside the retention window, newest first, capped. */
export function pruneMemoryEvents(
  events: readonly MemoryEvent[],
  nowMs: number,
): MemoryEvent[] {
  return sortMemoryEvents(events)
    .filter((event) => {
      const ts = Date.parse(event.occurredAt);
      return (
        Number.isFinite(ts) &&
        ts <= nowMs &&
        nowMs - ts <= MEMORY_RETENTION_MS
      );
    })
    .slice(0, MEMORY_MAX_EVENTS);
}

export function createMemoryEvent(
  input: MemoryEventInput,
  nowMs: number,
  id: string,
): MemoryEvent | null {
  const note = input.note?.trim();
  const candidate = {
    id,
    kind: input.kind,
    occurredAt: new Date(nowMs).toISOString(),
    ...(note ? { note } : {}),
  };
  const parsed = MemoryEventSchema.safeParse(candidate);
  if (!parsed.success) return null;
  if (parsed.data.kind === "note" && !parsed.data.note) return null;
  return parsed.data;
}

/** Add one event and apply retention. Invalid input leaves the list unchanged. */
export function withMemoryEvent(
  events: readonly MemoryEvent[],
  input: MemoryEventInput,
  nowMs: number,
  id: string,
): MemoryEvent[] {
  const event = createMemoryEvent(input, nowMs, id);
  if (!event) return [...events];
  return pruneMemoryEvents([event, ...events], nowMs);
}

export function withoutMemoryEvent(
  events: readonly MemoryEvent[],
  id: string,
): MemoryEvent[] {
  return events.filter((event) => event.id !== id);
}

export function loadMemoryState(
  storage: StorageLike | null = browserStorage(),
): MemoryState {
  if (!storage) return createInitialMemoryState();
  try {
    const raw = storage.getItem(MEMORY_STORAGE_KEY);
    if (!raw) return createInitialMemoryState();
    const parsed: unknown = JSON.parse(raw);
    const validated = MemoryStateSchema.safeParse(parsed);
    if (!validated.success) return createInitialMemoryState();
    return {
      version: 1,
      events: sortMemoryEvents(validated.data.events),
    };
  } catch {
    return createInitialMemoryState();
  }
}

export function saveMemoryState(
  state: MemoryState,
  storage: StorageLike | null = browserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearMemoryStorage(
  storage: StorageLike | null = browserStorage(),
): void {
  try {
    storage?.removeItem(MEMORY_STORAGE_KEY);
  } catch {
    // Blocked storage should not stop the in-memory forget action.
  }
}

const MEMORY_KIND_KEYS: Record<MemoryKind, TranslationKey> = {
  groceries: "memoryGroceries",
  home_cooked: "memoryHomeCooked",
  ordered_out: "memoryOrderedOut",
  skipped_delivery: "memorySkippedDelivery",
  note: "memoryNoteKind",
};

export function memoryKindLabel(
  language: Language,
  kind: MemoryKind,
): string {
  return translate(language, MEMORY_KIND_KEYS[kind]);
}

/** Label for a remembered event; a custom note shows its own text. */
export function memoryEventLabel(
  language: Language,
  event: MemoryEvent,
): string {
  if (event.kind === "note") {
    return event.note?.trim() || translate(language, "memoryNoteKind");
  }
  return memoryKindLabel(language, event.kind);
}

export function formatMemoryWhen(
  occurredAt: string,
  language: Language,
): string {
  const date = new Date(occurredAt);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(languageLocale(language), {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}
