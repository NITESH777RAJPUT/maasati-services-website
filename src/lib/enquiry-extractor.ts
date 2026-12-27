import type { EnquiryDraft, EnquiryFieldKey } from "./enquiry-schema";

const REQUIRED_CONFIRMATION_FIELDS: EnquiryFieldKey[] = [
  "contactPerson",
  "companyName",
  "phone",
  "email",
  "requiredService",
];

const RECOMMENDED_ENQUIRY_FIELDS: EnquiryFieldKey[] = [
  "quantity",
  "skillCategory",
  "location",
  "expectedJoiningDate",
  "industry",
];

export function extractEnquiryFromText(text: string): EnquiryDraft {
  const draft: EnquiryDraft = {};
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();

  // Quantity (e.g., "50 skilled workers", "need 25 helpers", "15 staff")
  const quantityMatch = trimmed.match(
    /\b(\d{1,4})\s+(?:skilled|semi[- ]?skilled|unskilled|workers?|staff|employees?|people|persons?|technicians?|helpers?|operators?|professionals?|managers?|manpower|log|karmchari)\b/i
  );
  if (quantityMatch) {
    draft.quantity = quantityMatch[1];
  }

  // Required Service & Skill Category
  if (/(semi[- ]?skilled)/i.test(lower)) {
    draft.requiredService = "Semi-Skilled Manpower";
    draft.skillCategory = "Blue-Collar Workforce (Semi-Skilled)";
  } else if (/(unskilled|helper|housekeeping|loader)/i.test(lower)) {
    draft.requiredService = "Unskilled Manpower";
    draft.skillCategory = "Blue-Collar Workforce (Unskilled)";
  } else if (/(skilled|technician|electrician|mechanic|fitter|welder|operator)/i.test(lower)) {
    draft.requiredService = "Skilled Manpower";
    draft.skillCategory = "Blue-Collar Workforce (Skilled)";
  } else if (/(contractual|contract[- ]based|temporary)/i.test(lower)) {
    draft.requiredService = "Contractual Manpower Services";
  } else if (/(full[- ]?time|permanent|direct hire)/i.test(lower)) {
    draft.requiredService = "Full-Time Staffing";
  }

  // Executive / White-collar detection
  if (/(vp\b|vice president|director|head of|senior management|cxo)/i.test(lower)) {
    draft.skillCategory = "Senior Management & VP-Level Professionals";
    if (!draft.requiredService) {
      draft.requiredService = "Full-Time Staffing";
    }
  } else if (/(white[- ]?collar|admin|accountant|executive|coordinator|hr\b|back[- ]?office)/i.test(lower)) {
    draft.skillCategory = "White-Collar Professionals";
    if (!draft.requiredService) {
      draft.requiredService = "Full-Time Staffing";
    }
  }

  // Industry
  if (/(factory|plant|manufacturing|industrial|warehouse|production|workshop)/i.test(lower)) {
    draft.industry = "Industrial Units";
  } else if (/(corporate|it office|hq|headquarters|business office|corporate office)/i.test(lower)) {
    draft.industry = "Corporate Offices";
  } else if (/(commercial|mall|retail|hotel|facility|showroom|hospital|complex)/i.test(lower)) {
    draft.industry = "Commercial Establishments";
  }

  // Location (e.g., "in Pune", "at Boisar", "for Tarapur MIDC")
  const locationMatch = trimmed.match(
    /\b(?:in|at|location[:\s]+)\s*([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+){0,2})/
  );
  if (locationMatch) {
    const candidate = locationMatch[1].trim();
    const stopWords = new Set([
      "India",
      "Next",
      "Month",
      "Week",
      "Services",
      "Maasati",
      "Please",
      "Need",
    ]);
    if (!stopWords.has(candidate)) {
      draft.location = candidate;
    }
  }

  // Expected joining date / timing
  const dateMatch = trimmed.match(
    /\b(next month|this month|next week|immediately|urgent|asap|\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}-\d{2}-\d{2}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{4})\b/i
  );
  if (dateMatch) {
    draft.expectedJoiningDate = dateMatch[1].trim();
  }

  // Email
  const emailMatch = trimmed.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  if (emailMatch) {
    draft.email = emailMatch[0];
  }

  // Phone number (Indian or international 10-13 digits)
  const phoneMatch = trimmed.match(/(?:\+91[\s-]?)?[6-9]\d{9}\b|\b\d{10,12}\b/);
  if (phoneMatch) {
    draft.phone = phoneMatch[0];
  }

  return draft;
}

export function mergeEnquiryDrafts(
  base?: EnquiryDraft,
  incoming?: EnquiryDraft
): EnquiryDraft {
  const merged: EnquiryDraft = { ...(base ?? {}) };
  if (!incoming) return merged;

  const keys = Object.keys(incoming) as EnquiryFieldKey[];
  for (const key of keys) {
    const value = incoming[key];
    if (typeof value === "string" && value.trim().length > 0) {
      merged[key] = value.trim();
    }
  }

  return merged;
}

export function hasMeaningfulEnquiryData(draft?: EnquiryDraft): boolean {
  if (!draft) return false;
  return Boolean(
    draft.quantity ||
      draft.requiredService ||
      draft.skillCategory ||
      draft.industry ||
      draft.location ||
      draft.expectedJoiningDate ||
      draft.companyName
  );
}

export function getMissingRequiredFields(draft?: EnquiryDraft): EnquiryFieldKey[] {
  const current = draft ?? {};
  const missing: EnquiryFieldKey[] = [];

  for (const key of REQUIRED_CONFIRMATION_FIELDS) {
    if (!current[key] || !String(current[key]).trim()) {
      missing.push(key);
    }
  }

  for (const key of RECOMMENDED_ENQUIRY_FIELDS) {
    if (!current[key] || !String(current[key]).trim()) {
      missing.push(key);
    }
  }

  return missing;
}
