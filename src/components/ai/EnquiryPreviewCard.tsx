"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  Mail,
  Send,
  ShieldAlert,
} from "lucide-react";
import {
  COMPANY,
  DEFAULT_SKILL_CATEGORIES,
  INDUSTRY_OPTIONS,
  SERVICE_OPTIONS,
  SKILL_CATEGORIES_BY_SERVICE,
} from "@/lib/company";
import {
  buildEnquiryPlainText,
  buildEnquiryWhatsAppUrl,
  type EnquiryDraft,
} from "@/lib/enquiry-schema";
import { WhatsAppIcon } from "../icons/WhatsAppIcon";
import { EnquiryFallbackActions } from "../EnquiryFallbackActions";
import { DarkSelect } from "./DarkSelect";

interface EnquiryPreviewCardProps {
  draft: EnquiryDraft;
  onChange: (updated: EnquiryDraft) => void;
}

interface DeliveryState {
  status: "idle" | "submitting" | "delivered" | "fallback" | "error";
  message?: string;
  gmailComposeUrl?: string;
  mailtoUrl?: string;
  formattedEnquiryText?: string;
  fieldErrors?: Record<string, string>;
}

export function EnquiryPreviewCard({ draft, onChange }: EnquiryPreviewCardProps) {
  const [editing, setEditing] = useState(true);
  const [confirmed, setConfirmed] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [delivery, setDelivery] = useState<DeliveryState>({ status: "idle" });
  const isTestModeClient =
    process.env.NEXT_PUBLIC_ENQUIRY_TEST_MODE !== "false";
  const confirmedWhatsAppPhone = !isTestModeClient
    ? COMPANY.phones.find((phone) => phone.whatsappConfirmed)
    : undefined;
  const whatsappUrl = confirmedWhatsAppPhone
    ? buildEnquiryWhatsAppUrl(draft, confirmedWhatsAppPhone.whatsappHref)
    : null;

  const skillOptions =
    SKILL_CATEGORIES_BY_SERVICE[draft.requiredService ?? ""] ??
    DEFAULT_SKILL_CATEGORIES;
  const isCustomSkill =
    Boolean(draft.skillCategory) &&
    draft.skillCategory !== "Other" &&
    !skillOptions.includes(draft.skillCategory!);

  const updateField = (key: keyof EnquiryDraft, value: string) => {
    const next: EnquiryDraft = { ...draft, [key]: value };
    if (key === "requiredService") {
      next.skillCategory = "";
    }
    onChange(next);
    setConfirmed(false);
    if (delivery.status !== "idle") {
      setDelivery({ status: "idle" });
    }
  };

  const handleConfirmAndSend = async () => {
    if (!confirmed || !privacyAccepted) {
      setDelivery({
        status: "error",
        message:
          "Please confirm that you reviewed these details and acknowledge the privacy notice before sending.",
      });
      return;
    }

    setDelivery({ status: "submitting" });

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactPerson: draft.contactPerson ?? "",
          companyName: draft.companyName ?? "",
          phone: draft.phone ?? "",
          email: draft.email ?? "",
          requiredService: draft.requiredService ?? "",
          industry: draft.industry ?? "",
          quantity: draft.quantity ?? "",
          skillCategory: draft.skillCategory ?? "",
          location: draft.location ?? "",
          expectedJoiningDate: draft.expectedJoiningDate ?? "",
          additionalRequirements: draft.additionalRequirements ?? "",
          confirmedByUser: true,
          privacyAccepted: true,
        }),
      });

      const data = (await response.json()) as {
        delivered?: boolean;
        message?: string;
        error?: string;
        gmailComposeUrl?: string;
        mailtoFallbackUrl?: string;
        formattedEnquiryText?: string;
        fieldErrors?: Record<string, string>;
      };

      const fallbackText =
        data.formattedEnquiryText || buildEnquiryPlainText(draft);

      if (response.ok && data.delivered) {
        setDelivery({
          status: "delivered",
          message:
            data.message ||
            "Thank you! Your enquiry has been submitted successfully.",
        });
        setEditing(false);
        return;
      }

      if (data.fieldErrors) {
        setDelivery({
          status: "error",
          message:
            data.error || "Please review the required fields and try again.",
          fieldErrors: data.fieldErrors,
        });
        return;
      }

      setDelivery({
        status: "fallback",
        message:
          "We couldn't send your enquiry right now. Please try an alternative contact option.",
        gmailComposeUrl: data.gmailComposeUrl,
        mailtoUrl: data.mailtoFallbackUrl,
        formattedEnquiryText: fallbackText,
      });
    } catch {
      setDelivery({
        status: "fallback",
        message:
          "We couldn't send your enquiry right now. Please try an alternative contact option.",
        formattedEnquiryText: buildEnquiryPlainText(draft),
      });
    }
  };

  const inputClass =
    "w-full rounded-sm border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-xs text-white placeholder:text-slate-400 focus:border-[#ff8500] focus:outline-none";

  return (
    <div className="mt-3 rounded-md border border-[#ff8500]/40 bg-[#061f38]/95 p-3.5 text-xs text-slate-100">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-2">
          <Mail className="h-3.5 w-3.5 text-[#ff8500]" aria-hidden="true" />
          <span className="font-bold text-white">
            Structured Enquiry Preview
          </span>
        </div>
        {delivery.status !== "delivered" ? (
          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-[11px] font-medium text-[#ffbf73] hover:bg-white/10 cursor-pointer"
          >
            <Edit3 className="h-3 w-3" aria-hidden="true" />
            <span>{editing ? "Summary" : "Edit"}</span>
          </button>
        ) : null}
      </div>

      {editing && delivery.status !== "delivered" ? (
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Contact Person *
            </label>
            <input
              type="text"
              value={draft.contactPerson ?? ""}
              onChange={(e) => updateField("contactPerson", e.target.value)}
              placeholder="Full name"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Company Name *
            </label>
            <input
              type="text"
              value={draft.companyName ?? ""}
              onChange={(e) => updateField("companyName", e.target.value)}
              placeholder="Establishment name"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Phone *
            </label>
            <input
              type="tel"
              value={draft.phone ?? ""}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="+91 98XXXXXXXX"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Email *
            </label>
            <input
              type="email"
              value={draft.email ?? ""}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="you@company.com"
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Required Service *
            </label>
            <DarkSelect
              value={draft.requiredService ?? ""}
              onChange={(val) => updateField("requiredService", val)}
              options={SERVICE_OPTIONS}
              placeholder="Select service"
              ariaLabel="Required Service"
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Industry
            </label>
            <DarkSelect
              value={draft.industry ?? ""}
              onChange={(val) => updateField("industry", val)}
              options={INDUSTRY_OPTIONS}
              placeholder="Select industry"
              ariaLabel="Industry"
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Quantity
            </label>
            <input
              type="number"
              min={1}
              step={1}
              value={draft.quantity ?? ""}
              onChange={(e) => updateField("quantity", e.target.value)}
              placeholder="e.g. 50"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Skill Category
            </label>
            <DarkSelect
              value={isCustomSkill ? "Other" : (draft.skillCategory ?? "")}
              onChange={(val) => updateField("skillCategory", val)}
              options={skillOptions}
              placeholder="Select skill category"
              ariaLabel="Skill Category"
            />
            {isCustomSkill || draft.skillCategory === "Other" ? (
              <input
                type="text"
                value={draft.skillCategory === "Other" ? "" : (draft.skillCategory ?? "")}
                onChange={(e) =>
                  updateField("skillCategory", e.target.value || "Other")
                }
                placeholder="Specify custom skill"
                className={`${inputClass} mt-1.5`}
              />
            ) : null}
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Job Location
            </label>
            <input
              type="text"
              value={draft.location ?? ""}
              onChange={(e) => updateField("location", e.target.value)}
              placeholder="City / MIDC area"
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Expected Joining Date
            </label>
            <input
              type="text"
              value={draft.expectedJoiningDate ?? ""}
              onChange={(e) =>
                updateField("expectedJoiningDate", e.target.value)
              }
              placeholder="e.g. Next month / YYYY-MM-DD"
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Additional Requirements
            </label>
            <textarea
              rows={2}
              value={draft.additionalRequirements ?? ""}
              onChange={(e) =>
                updateField("additionalRequirements", e.target.value)
              }
              placeholder="Shift timings, role specifics, etc."
              className={inputClass}
            />
          </div>
        </div>
      ) : (
        <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
          {[
            ["Contact", draft.contactPerson],
            ["Company", draft.companyName],
            ["Phone", draft.phone],
            ["Email", draft.email],
            ["Service", draft.requiredService],
            ["Industry", draft.industry],
            ["Quantity", draft.quantity],
            ["Skill", draft.skillCategory],
            ["Location", draft.location],
            ["Joining", draft.expectedJoiningDate],
          ].map(([label, val]) =>
            val ? (
              <div key={label} className="truncate">
                <dt className="inline font-semibold text-slate-400">
                  {label}:{" "}
                </dt>
                <dd className="inline text-white">{val}</dd>
              </div>
            ) : null
          )}
        </dl>
      )}

      {delivery.status !== "delivered" ? (
        <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
          <label className="flex items-start gap-2 text-[11px] leading-snug text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 accent-[#ff8500]"
            />
            <span>
              I have reviewed these enquiry details and approve preparing/sending
              them to{" "}
              <strong className="text-white">{COMPANY.email.display}</strong>.
            </span>
          </label>
          <label className="flex items-start gap-2 text-[11px] leading-snug text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
              className="mt-0.5 accent-[#ff8500]"
            />
            <span>
              Privacy notice: Your enquiry details are transmitted directly to
              Maasati Services ({COMPANY.email.display}) by email to respond to
              your request and are not permanently stored.
            </span>
          </label>

          <div className="mt-1 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={delivery.status === "submitting"}
              onClick={handleConfirmAndSend}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#ff8500] px-4 py-2 text-xs font-bold text-[#062442] transition-colors hover:bg-[#e07500] hover:text-white disabled:opacity-60 cursor-pointer"
            >
              {delivery.status === "submitting" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
                  <span>Sending Enquiry...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Confirm &amp; Send Enquiry</span>
                </>
              )}
            </button>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Opens WhatsApp so you can review and press Send"
                className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#25D366]/50 bg-[#25D366]/15 px-3 py-2 text-xs font-semibold text-[#79f0a4] hover:bg-[#25D366] hover:text-white"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                <span>WhatsApp</span>
              </a>
            ) : null}
          </div>
        </div>
      ) : null}

      {delivery.status === "delivered" ? (
        <div
          role="status"
          className="mt-3 flex items-start gap-2 rounded-sm border border-emerald-400/40 bg-emerald-500/15 p-2.5 text-[11px] text-emerald-100"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <p>{delivery.message}</p>
        </div>
      ) : null}

      {delivery.status === "fallback" ? (
        <div
          role="alert"
          className="mt-3 space-y-2.5 rounded-sm border border-[#ff8500]/50 bg-[#ff8500]/15 p-2.5 text-[11px] text-[#ffe1bd]"
        >
          <div className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8500]" aria-hidden="true" />
            <p className="font-semibold text-white">{delivery.message}</p>
          </div>
          <EnquiryFallbackActions
            compact
            gmailComposeUrl={delivery.gmailComposeUrl}
            mailtoFallbackUrl={delivery.mailtoUrl}
            formattedEnquiryText={delivery.formattedEnquiryText || ""}
            onRetry={() => void handleConfirmAndSend()}
          />
        </div>
      ) : null}

      {delivery.status === "error" ? (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-sm border border-red-400/40 bg-red-500/15 p-2.5 text-[11px] text-red-100"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
          <div>
            <p>{delivery.message}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
