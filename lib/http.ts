import { NextResponse } from "next/server";
import { z } from "zod";
import { AppError, isAppError, logServerEvent } from "@/lib/errors";

export async function parseJson<T>(
  request: Request,
  schema: z.ZodType<T>,
): Promise<T> {
  let raw: unknown;
  try {
    raw = (await request.json()) as unknown;
  } catch {
    throw new AppError({
      code: "INVALID_INPUT",
      status: 400,
      message: "Send a valid JSON body.",
      retryable: false,
    });
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const field = first?.path.join(".");
    throw new AppError({
      code: "INVALID_INPUT",
      status: 400,
      message: field
        ? `Check the "${field}" field and try again.`
        : "Check the request and try again.",
      retryable: false,
    });
  }
  return parsed.data;
}

export function errorResponse(error: unknown): NextResponse {
  let appError: AppError;
  if (isAppError(error)) {
    appError = error;
  } else {
    logServerEvent(
      `[api] unexpected error (${error instanceof Error ? error.name : "unknown"})`,
    );
    appError = new AppError({
      code: "INTERNAL_ERROR",
      status: 500,
      message: "Something went wrong on the server.",
      retryable: true,
    });
  }

  return NextResponse.json(
    {
      error: {
        code: appError.code,
        message: appError.message,
        retryable: appError.retryable,
      },
    },
    { status: appError.status },
  );
}
