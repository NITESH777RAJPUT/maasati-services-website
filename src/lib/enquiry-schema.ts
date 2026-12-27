import { z } from "zod";
import { COMPANY } from "./company";

export const ENQUIRY_FIELD_KEYS = [
  "contactPerson",
  "companyName",
  "phone",
  "email",
  "requiredService",
  "industry",
  "quantity",
  "skillCategory",
  "location",
  "expectedJoiningDate",
  "additionalRequirements",
] as const;

export type EnquiryFieldKey = (typeof ENQUIRY_FIELD_KEYS)[number];

export interface EnquiryDraft {
  contactPerson?: string;
  companyName?: string;
  phone?: string;
  email?: string;
  requiredService?: string;
  industry?: string;
  quantity?: string;
  skillCategory?: string;
  location?: string;
  expectedJoiningDate?: string;
  additionalRequirements?: string;
}

export const enquiryDraftSchema = z
  .object({
    contactPerson: z.string().trim().max(120).optional().default(""),
    companyName: z.string().trim().max(160).optional().default(""),
    phone: z.string().trim().max(32).optional().default(""),
    email: z.string().trim().max(160).optional().default(""),
    requiredService: z.string().trim().max(120).optional().default(""),
    industry: z.string().trim().max(120).optional().default(""),
    quantity: z
      .string()
      .trim()
      .max(60)
      .optional()
      .default("")
      .refine(
        (val) => val === "" || /^[1-9]\d{0,5}$/.test(val),
        "Workforce quantity must be a positive whole number."
      ),
    skillCategory: z.string().trim().max(120).optional().default(""),
    location: z.string().trim().max(180).optional().default(""),
    expectedJoiningDate: z.string().trim().max(80).optional().default(""),
    additionalRequirements: z.string().trim().max(1200).optional().default(""),
  })
  .strict();

export const enquirySubmissionSchema = z
  .object({
    contactPerson: z
      .string()
      .trim()
      .min(2, "Please enter the contact person's name.")
      .max(120, "Contact person name is too long."),
    companyName: z
      .string()
      .trim()
      .min(2, "Please enter the company or establishment name.")
      .max(160, "Company name is too long."),
    phone: z
      .string()
      .trim()
      .min(10, "Please enter a valid phone number.")
      .max(32, "Phone number is too long.")
      .refine(
        (val) => val.replace(/\D/g, "").length >= 10,
        "Please enter at least 10 digits for the phone number."
      ),
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address.")
      .max(160, "Email address is too long."),
    requiredService: z
      .string()
      .trim()
      .min(2, "Please select or specify a required service.")
      .max(120),
    industry: z.string().trim().max(120).optional().default(""),
    quantity: z
      .string()
      .trim()
      .max(60)
      .optional()
      .default("")
      .refine(
        (val) => val === "" || /^[1-9]\d{0,5}$/.test(val),
        "Workforce quantity must be a positive whole number."
      ),
    skillCategory: z.string().trim().max(120).optional().default(""),
    location: z.string().trim().max(180).optional().default(""),
    expectedJoiningDate: z.string().trim().max(80).optional().default(""),
    additionalRequirements: z.string().trim().max(1200).optional().default(""),
    confirmedByUser: z.literal(true, {
      message: "Please review and confirm your enquiry details before sending.",
    }),
    privacyAccepted: z.literal(true, {
      message: "Please acknowledge the privacy notice before submitting.",
    }),
    /** Hidden honeypot field for spam protection; must remain empty. */
    website: z.string().max(0, "Invalid submission.").optional().default(""),
  })
  .strict();

export type ValidatedEnquirySubmission = z.infer<
  typeof enquirySubmissionSchema
>;

export const chatMessageSchema = z
  .object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().min(1).max(1500),
  })
  .strict();

export const chatRequestSchema = z
  .object({
    messages: z
      .array(chatMessageSchema)
      .min(1, "Please enter a message.")
      .max(16, "Conversation turn limit reached. Please clear chat to continue."),
    language: z.enum(["auto", "en", "hi", "hinglish"]).optional().default("auto"),
    currentEnquiry: enquiryDraftSchema.optional(),
  })
  .strict();

export type ChatRequestPayload = z.infer<typeof chatRequestSchema>;

export const ALLOWED_NAV_TARGETS = [
  "#home",
  "#about",
  "#services",
  "#industries",
  "#staffing",
  "#solutions",
  "#contact",
] as const;

export type NavTarget = (typeof ALLOWED_NAV_TARGETS)[number];

export interface AssistantResponsePayload {
  reply: string;
  mode: "live" | "limited";
  provider?: "gemini" | "openai" | "knowledge-base";
  detectedLanguage?: "en" | "hi" | "hinglish";
  extractedEnquiry: EnquiryDraft;
  missingFields: EnquiryFieldKey[];
  shouldShowEnquiryCard: boolean;
  suggestedSection?: NavTarget | null;
  followUpSuggestions: string[];
  notice?: string;
}

export function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, 200);
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildEnquirySubject(draft: EnquiryDraft): string {
  const subjectPart = sanitizeHeaderValue(
    draft.requiredService || "Manpower Requirement"
  );
  const companyPart = sanitizeHeaderValue(
    draft.companyName || "Prospective Client"
  );
  return `Manpower Enquiry: ${subjectPart} — ${companyPart}`;
}

export function buildEnquiryPlainText(draft: EnquiryDraft): string {
  const contactLines = [
    draft.contactPerson ? `Contact Person: ${draft.contactPerson}` : "",
    draft.companyName ? `Company Name: ${draft.companyName}` : "",
    draft.phone ? `Phone Number: ${draft.phone}` : "",
    draft.email ? `Email Address: ${draft.email}` : "",
  ].filter(Boolean);

  const workforceLines = [
    draft.requiredService ? `Required Service: ${draft.requiredService}` : "",
    draft.industry ? `Industry: ${draft.industry}` : "",
    draft.quantity ? `Workforce Quantity: ${draft.quantity}` : "",
    draft.skillCategory ? `Skill Category: ${draft.skillCategory}` : "",
    draft.location ? `Job Location: ${draft.location}` : "",
    draft.expectedJoiningDate
      ? `Expected Joining Date: ${draft.expectedJoiningDate}`
      : "",
    draft.additionalRequirements
      ? `Additional Requirements:\n${draft.additionalRequirements}`
      : "",
  ].filter(Boolean);

  const sections = [
    "Hello Maasati Services,",
    "",
    "I would like to submit the following manpower and staffing enquiry:",
  ];

  if (contactLines.length > 0) {
    sections.push("", "Contact Information", "-------------------", ...contactLines);
  }
  if (workforceLines.length > 0) {
    sections.push(
      "",
      "Workforce Requirements",
      "----------------------",
      ...workforceLines
    );
  }

  sections.push("", "Prepared via the Maasati Services website.");
  return sections.join("\n");
}

export function buildEnquiryMailtoUrl(
  draft: EnquiryDraft,
  recipientOverride?: string
): string {
  const recipient = (recipientOverride || COMPANY.email.display).trim();
  const subject = buildEnquirySubject(draft);
  const body = buildEnquiryPlainText(draft);
  return `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

export function buildEnquiryGmailComposeUrl(
  draft: EnquiryDraft,
  recipientOverride?: string
): string {
  const recipient = (recipientOverride || COMPANY.email.display).trim();
  const subject = buildEnquirySubject(draft);
  const body = buildEnquiryPlainText(draft);
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    recipient
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildEnquiryWhatsAppUrl(
  draft: EnquiryDraft,
  waBaseHref: string
): string {
  const lines = [
    "Hello Maasati Services,",
    "I would like to submit a manpower enquiry:",
    "",
    draft.contactPerson ? `Name: ${draft.contactPerson}` : "",
    draft.companyName ? `Company: ${draft.companyName}` : "",
    draft.phone ? `Phone: ${draft.phone}` : "",
    draft.email ? `Email: ${draft.email}` : "",
    draft.requiredService ? `Service: ${draft.requiredService}` : "",
    draft.industry ? `Industry: ${draft.industry}` : "",
    draft.quantity ? `Quantity: ${draft.quantity}` : "",
    draft.skillCategory ? `Skill Category: ${draft.skillCategory}` : "",
    draft.location ? `Location: ${draft.location}` : "",
    draft.expectedJoiningDate ? `Joining: ${draft.expectedJoiningDate}` : "",
    draft.additionalRequirements
      ? `Details: ${draft.additionalRequirements}`
      : "",
  ].filter(Boolean);

  const base = waBaseHref.split("?")[0];
  return `${base}?text=${encodeURIComponent(lines.join("\n"))}`;
}
