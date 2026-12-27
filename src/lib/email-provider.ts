import { Resend } from "resend";
import nodemailer from "nodemailer";
import { COMPANY } from "./company";
import {
  buildEnquiryGmailComposeUrl,
  buildEnquiryMailtoUrl,
  buildEnquiryPlainText,
  escapeHtml,
  sanitizeHeaderValue,
  type ValidatedEnquirySubmission,
} from "./enquiry-schema";

export const USER_FRIENDLY_DELIVERY_ERROR =
  "We couldn't send your enquiry right now. Please try an alternative contact option.";

export interface EmailDeliveryResult {
  delivered: boolean;
  configured: boolean;
  testMode: boolean;
  reason?:
    | "missing_credentials"
    | "missing_test_recipient"
    | "auth_failed"
    | "delivery_failed";
  provider?: "smtp" | "resend";
  messageId?: string;
  recipientUsed?: string;
  gmailComposeUrl?: string;
  mailtoFallbackUrl?: string;
  formattedEnquiryText: string;
  message: string;
}

const OFFICIAL_COMPANY_EMAIL = COMPANY.email.display.toLowerCase();

export function isEnquiryTestMode(): boolean {
  const flag = process.env.ENQUIRY_TEST_MODE?.trim().toLowerCase();
  if (flag === "true") return true;
  if (flag === "false") return false;
  return process.env.NODE_ENV !== "production";
}

function isValidEmail(value?: string): value is string {
  return Boolean(value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()));
}

export function resolveEnquiryRecipient(): {
  recipient: string | null;
  testMode: boolean;
  error?: string;
} {
  const testMode = isEnquiryTestMode();
  const explicitTest = process.env.ENQUIRY_TEST_EMAIL?.trim();
  const configuredTo = process.env.ENQUIRY_TO_EMAIL?.trim();

  if (testMode) {
    const candidate = isValidEmail(explicitTest)
      ? explicitTest
      : isValidEmail(configuredTo)
        ? configuredTo
        : null;

    if (!candidate || candidate.toLowerCase() === OFFICIAL_COMPANY_EMAIL) {
      return {
        recipient: null,
        testMode: true,
        error:
          "Development test mode requires a personal testing email in ENQUIRY_TEST_EMAIL or ENQUIRY_TO_EMAIL.",
      };
    }

    return { recipient: candidate, testMode: true };
  }

  return {
    recipient: isValidEmail(configuredTo) ? configuredTo : OFFICIAL_COMPANY_EMAIL,
    testMode: false,
  };
}

function getEmailProviderConfig(): "resend" | "smtp" | null {
  const preference = process.env.EMAIL_PROVIDER?.trim().toLowerCase();
  const hasResend = Boolean(
    process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim()
  );
  const hasSmtp = Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );

  if (preference === "resend") {
    return hasResend ? "resend" : null;
  }
  if (preference === "smtp") {
    return hasSmtp ? "smtp" : null;
  }

  if (hasResend) return "resend";
  if (hasSmtp) return "smtp";
  return null;
}

interface EmailField {
  label: string;
  value: string;
  isEmail?: boolean;
  isPhone?: boolean;
  preserveNewlines?: boolean;
}

function renderStackedField(field: EmailField): string {
  const escapedLabel = escapeHtml(field.label);
  const escapedValue = escapeHtml(field.value);
  const valueStyle = field.preserveNewlines
    ? "margin:4px 0 0 0;font-size:15px;line-height:1.55;color:#0f1f30;word-break:break-word;overflow-wrap:anywhere;white-space:pre-line;"
    : "margin:4px 0 0 0;font-size:15px;line-height:1.5;color:#0f1f30;font-weight:500;word-break:break-word;overflow-wrap:anywhere;";

  let renderedValue = escapedValue;
  if (field.isEmail) {
    const safeHref = encodeURIComponent(sanitizeHeaderValue(field.value));
    renderedValue = `<a href="mailto:${safeHref}" style="color:#062442;text-decoration:underline;word-break:break-all;overflow-wrap:anywhere;">${escapedValue}</a>`;
  } else if (field.isPhone) {
    const tel = field.value.replace(/[^\d+]/g, "");
    renderedValue = `<a href="tel:${escapeHtml(tel)}" style="color:#062442;text-decoration:none;word-break:break-word;">${escapedValue}</a>`;
  }

  return `
    <tr>
      <td style="padding:12px 0;border-bottom:1px solid #e5ebf1;vertical-align:top;">
        <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#52657a;line-height:1.3;">
          ${escapedLabel}
        </p>
        <p style="${valueStyle}">
          ${renderedValue}
        </p>
      </td>
    </tr>`;
}

function renderEmailSection(title: string, fields: EmailField[]): string {
  if (fields.length === 0) return "";
  const rows = fields.map(renderStackedField).join("");

  return `
    <tr>
      <td style="padding:20px 24px 6px 24px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
          <tr>
            <td style="padding:0 0 10px 0;border-bottom:2px solid #062442;">
              <p style="margin:0;font-size:13px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#062442;">
                <span style="display:inline-block;width:8px;height:8px;background-color:#ff8500;margin-right:8px;vertical-align:middle;border-radius:1px;"></span>${escapeHtml(title)}
              </p>
            </td>
          </tr>
          ${rows}
        </table>
      </td>
    </tr>`;
}

export function buildEnquiryEmailTemplates(
  data: ValidatedEnquirySubmission,
  testMode: boolean
): { subject: string; text: string; html: string } {
  const prefix = testMode ? "[TEST MODE] " : "";
  const subject = sanitizeHeaderValue(
    `${prefix}Manpower Enquiry: ${data.requiredService} — ${data.companyName}`
  );

  // Include ONLY fields that have a non-empty value (hide empty optional fields).
  const contactFields: EmailField[] = [
    { label: "Contact Person", value: data.contactPerson },
    { label: "Company Name", value: data.companyName },
    { label: "Phone Number", value: data.phone, isPhone: true },
    { label: "Email Address", value: data.email, isEmail: true },
  ].filter((f) => f.value.trim().length > 0);

  const workforceFields: EmailField[] = [
    { label: "Required Service", value: data.requiredService },
    { label: "Industry", value: data.industry || "" },
    { label: "Workforce Quantity", value: data.quantity || "" },
    { label: "Skill Category", value: data.skillCategory || "" },
    { label: "Job Location", value: data.location || "" },
    { label: "Expected Joining Date", value: data.expectedJoiningDate || "" },
    {
      label: "Additional Requirements",
      value: data.additionalRequirements || "",
      preserveNewlines: true,
    },
  ].filter((f) => f.value.trim().length > 0);

  const textLines = [
    `${prefix}${COMPANY.name} — Manpower Enquiry`,
    COMPANY.tagline,
    "=".repeat(48),
    "",
    "CONTACT INFORMATION",
    "-------------------",
    ...contactFields.map((f) => `${f.label}: ${f.value}`),
    "",
    "WORKFORCE REQUIREMENTS",
    "----------------------",
    ...workforceFields.map((f) =>
      f.preserveNewlines ? `${f.label}:\n${f.value}` : `${f.label}: ${f.value}`
    ),
    "",
    `Reply directly to: ${sanitizeHeaderValue(data.email)}`,
  ];

  const text = textLines.join("\n");
  const safeReplyEmail = sanitizeHeaderValue(data.email);
  const safeReplySubject = encodeURIComponent(`Re: ${subject}`);
  const replyHref = `mailto:${encodeURIComponent(
    safeReplyEmail
  )}?subject=${safeReplySubject}`;

  const testBanner = testMode
    ? `<tr>
        <td style="background-color:#fff4e5;border-bottom:1px solid #ffd29d;padding:10px 24px;">
          <p style="margin:0;font-size:12px;font-weight:700;color:#8a4600;line-height:1.4;">
            DEVELOPMENT TEST MODE — Delivered to the configured testing inbox only.
          </p>
        </td>
      </tr>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#eef2f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:#eef2f6;border-collapse:collapse;">
    <tr>
      <td align="center" style="padding:20px 12px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background-color:#ffffff;border:1px solid #d7e0ea;border-radius:8px;overflow:hidden;border-collapse:collapse;">
          <!-- Header -->
          <tr>
            <td style="background-color:#062442;padding:24px 24px 20px 24px;border-bottom:4px solid #ff8500;">
              <p style="margin:0;font-size:21px;font-weight:800;letter-spacing:0.02em;color:#ffffff;line-height:1.25;">
                ${escapeHtml(COMPANY.name)}
              </p>
              <p style="margin:6px 0 0 0;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#ffb05c;line-height:1.4;">
                ${escapeHtml(COMPANY.tagline)}
              </p>
            </td>
          </tr>

          ${testBanner}

          <!-- Intro -->
          <tr>
            <td style="padding:22px 24px 4px 24px;">
              <h1 style="margin:0;font-size:19px;font-weight:700;color:#062442;line-height:1.35;">
                New Manpower Enquiry
              </h1>
              <p style="margin:6px 0 0 0;font-size:14px;color:#4b5c6e;line-height:1.5;">
                A visitor submitted the following staffing enquiry through the ${escapeHtml(COMPANY.name)} website.
              </p>
            </td>
          </tr>

          <!-- Sections (Single-column stacked label above value) -->
          ${renderEmailSection("Contact Information", contactFields)}
          ${renderEmailSection("Workforce Requirements", workforceFields)}

          <!-- Reply CTA -->
          <tr>
            <td style="padding:24px 24px 26px 24px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
                <tr>
                  <td align="center" style="border-radius:4px;background-color:#ff8500;">
                    <a href="${replyHref}" style="display:inline-block;padding:12px 22px;font-size:14px;font-weight:700;color:#062442;text-decoration:none;border-radius:4px;">
                      Reply to Enquiry
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:12px 0 0 0;font-size:12px;color:#52657a;line-height:1.5;word-break:break-word;overflow-wrap:anywhere;">
                Direct reply address:
                <a href="mailto:${encodeURIComponent(safeReplyEmail)}" style="color:#062442;font-weight:600;text-decoration:underline;word-break:break-all;">${escapeHtml(safeReplyEmail)}</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f5f7fa;border-top:1px solid #d7e0ea;padding:16px 24px;">
              <p style="margin:0;font-size:12px;font-weight:700;color:#062442;">
                ${escapeHtml(COMPANY.name)}
              </p>
              <p style="margin:4px 0 0 0;font-size:12px;color:#52657a;line-height:1.45;">
                ${escapeHtml(COMPANY.shortLocation)} · ${escapeHtml(COMPANY.email.display)}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}

export async function sendEnquiryEmail(
  data: ValidatedEnquirySubmission
): Promise<EmailDeliveryResult> {
  const formattedEnquiryText = buildEnquiryPlainText(data);
  const { recipient, testMode, error: recipientError } =
    resolveEnquiryRecipient();

  if (!recipient) {
    console.error("[/api/enquiry config error]", recipientError);
    return {
      delivered: false,
      configured: false,
      testMode,
      reason: "missing_test_recipient",
      formattedEnquiryText,
      message: USER_FRIENDLY_DELIVERY_ERROR,
    };
  }

  const gmailComposeUrl = buildEnquiryGmailComposeUrl(data, recipient);
  const mailtoFallbackUrl = buildEnquiryMailtoUrl(data, recipient);
  const provider = getEmailProviderConfig();

  if (!provider) {
    console.error(
      "[/api/enquiry config error] No email provider credentials configured."
    );
    return {
      delivered: false,
      configured: false,
      testMode,
      reason: "missing_credentials",
      recipientUsed: testMode ? recipient : undefined,
      gmailComposeUrl,
      mailtoFallbackUrl,
      formattedEnquiryText,
      message: USER_FRIENDLY_DELIVERY_ERROR,
    };
  }

  const { subject, text, html } = buildEnquiryEmailTemplates(data, testMode);
  const safeReplyTo = sanitizeHeaderValue(data.email);

  if (provider === "smtp") {
    const smtpUser = process.env.SMTP_USER!.trim();
    const port = Number(process.env.SMTP_PORT || "465");
    const secure =
      process.env.SMTP_SECURE !== undefined
        ? process.env.SMTP_SECURE.trim().toLowerCase() === "true"
        : port === 465;

    const fromHeader = process.env.EMAIL_FROM?.trim()
      ? sanitizeHeaderValue(process.env.EMAIL_FROM.trim())
      : `"Maasati Services Website" <${sanitizeHeaderValue(smtpUser)}>`;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST!.trim(),
      port,
      secure,
      auth: {
        user: smtpUser,
        pass: process.env.SMTP_PASS!.replace(/\s+/g, ""),
      },
    });

    const info = await transporter.sendMail({
      from: fromHeader,
      to: recipient,
      replyTo: safeReplyTo,
      subject,
      text,
      html,
    });

    if (!info.accepted || info.accepted.length === 0) {
      throw new Error("SMTP server did not accept the recipient address.");
    }

    return {
      delivered: true,
      configured: true,
      testMode,
      provider: "smtp",
      messageId: info.messageId,
      gmailComposeUrl,
      mailtoFallbackUrl,
      formattedEnquiryText,
      message: "Thank you! Your enquiry has been submitted successfully.",
    };
  }

  const resend = new Resend(process.env.RESEND_API_KEY!.trim());
  const from = sanitizeHeaderValue(process.env.EMAIL_FROM!.trim());
  const result = await resend.emails.send({
    from,
    to: recipient,
    replyTo: safeReplyTo,
    subject,
    text,
    html,
  });

  if (result.error || !result.data?.id) {
    throw new Error(
      result.error?.message || "Email provider did not confirm acceptance."
    );
  }

  return {
    delivered: true,
    configured: true,
    testMode,
    provider: "resend",
    messageId: result.data.id,
    gmailComposeUrl,
    mailtoFallbackUrl,
    formattedEnquiryText,
    message: "Thank you! Your enquiry has been submitted successfully.",
  };
}
