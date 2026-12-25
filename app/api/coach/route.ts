import { NextResponse } from "next/server";
import { coachPurchase } from "@/lib/coach-service";
import { errorResponse, parseJson } from "@/lib/http";
import { CoachRequestSchema } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const input = await parseJson(request, CoachRequestSchema);
    const result = await coachPurchase(input);
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
