import { NextResponse } from "next/server";
import {
  buildEnquiryGmailComposeUrl,
  buildEnquiryMailtoUrl,
  buildEnquiryPlainText,
  enquirySubmissionSchema,
} from "@/lib/enquiry-schema";
import {
  resolveEnquiryRecipient,
  sendEnquiryEmail,
  USER_FRIENDLY_DELIVERY_ERROR,
} from "@/lib/email-provider";
import {
  checkRateLimit,
  getClientIp,
  isAllowedOrigin,
} from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16_000;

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
      { error: "Enquiry payload exceeds the maximum allowed size." },
      { status: 413, headers: { "Cache-Control": "no-store" } }
    );
  }

  const clientIp = getClientIp(request.headers);
  const rateLimit = checkRateLimit(clientIp, {
    namespace: "enquiry",
    limit: 6,
    windowMs: 10 * 60_000,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many enquiry submissions from this connection. Please wait before trying again or call us directly.",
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
      { error: "Enquiry payload exceeds the maximum allowed size." },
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

  const validation = enquirySubmissionSchema.safeParse(parsedJson);
  if (!validation.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of validation.error.issues) {
      const path = issue.path[0];
      if (typeof path === "string" && !fieldErrors[path]) {
        fieldErrors[path] = issue.message;
      }
    }
    return NextResponse.json(
      {
        error:
          validation.error.issues[0]?.message ||
          "Please review and correct the highlighted fields.",
        fieldErrors,
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const delivery = await sendEnquiryEmail(validation.data);
    return NextResponse.json(delivery, {
      status: delivery.delivered ? 200 : 202,
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": String(rateLimit.remaining),
      },
    });
  } catch (error) {
    const errObj = error as {
      code?: string;
      responseCode?: number;
      command?: string;
      message?: string;
    };
    const isAuthError =
      errObj?.code === "EAUTH" || errObj?.responseCode === 535;

    // Keep detailed technical diagnostics strictly in server logs (never leak to visitors).
    console.error("[/api/enquiry delivery error]", {
      reason: isAuthError ? "auth_failed" : "delivery_failed",
      code: errObj?.code || "UNKNOWN",
      responseCode: errObj?.responseCode || null,
      command: errObj?.command || null,
      message: errObj?.message || null,
    });

    const { recipient, testMode } = resolveEnquiryRecipient();
    const formattedEnquiryText = buildEnquiryPlainText(validation.data);

    return NextResponse.json(
      {
        delivered: false,
        configured: true,
        testMode,
        reason: isAuthError ? "auth_failed" : "delivery_failed",
        gmailComposeUrl: recipient
          ? buildEnquiryGmailComposeUrl(validation.data, recipient)
          : undefined,
        mailtoFallbackUrl: recipient
          ? buildEnquiryMailtoUrl(validation.data, recipient)
          : undefined,
        formattedEnquiryText,
        message: USER_FRIENDLY_DELIVERY_ERROR,
      },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
