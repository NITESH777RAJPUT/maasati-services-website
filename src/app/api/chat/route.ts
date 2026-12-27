import { NextResponse } from "next/server";
import { chatRequestSchema } from "@/lib/enquiry-schema";
import { generateAssistantResponse } from "@/lib/ai-provider";
import {
  checkRateLimit,
  getClientIp,
  isAllowedOrigin,
} from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 24_000;

export async function POST(request: Request) {
  if (!isAllowedOrigin(request.headers)) {
    return NextResponse.json(
      { error: "Request origin is not permitted." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Request payload exceeds the maximum allowed size." },
      { status: 413, headers: { "Cache-Control": "no-store" } }
    );
  }

  const clientIp = getClientIp(request.headers);
  const rateLimit = checkRateLimit(clientIp, {
    namespace: "chat",
    limit: 20,
    windowMs: 60_000,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many messages sent in a short time. Please wait a moment and try again.",
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json(
      { error: "Unable to read request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Request payload exceeds the maximum allowed size." },
      { status: 413, headers: { "Cache-Control": "no-store" } }
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const validation = chatRequestSchema.safeParse(parsedJson);
  if (!validation.success) {
    return NextResponse.json(
      {
        error:
          validation.error.issues[0]?.message ||
          "Please provide a valid chat message.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const response = await generateAssistantResponse(validation.data);
    return NextResponse.json(response, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": String(rateLimit.remaining),
      },
    });
  } catch (error) {
    console.error("[/api/chat error]", error instanceof Error ? error.message : error);
    return NextResponse.json(
      {
        error:
          "Maasati AI encountered an unexpected issue. Please try again or contact us directly.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
