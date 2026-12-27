"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Mail,
  RefreshCw,
} from "lucide-react";
import { GmailIcon } from "./icons/GmailIcon";

interface EnquiryFallbackActionsProps {
  gmailComposeUrl?: string;
  mailtoFallbackUrl?: string;
  formattedEnquiryText: string;
  onRetry?: () => void;
  compact?: boolean;
}

export function EnquiryFallbackActions({
  gmailComposeUrl,
  mailtoFallbackUrl,
  formattedEnquiryText,
  onRetry,
  compact = false,
}: EnquiryFallbackActionsProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(formattedEnquiryText);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = formattedEnquiryText;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (!ok) {
          throw new Error("Copy command failed");
        }
      }
      setCopyState("copied");
      setTimeout(() => setCopyState("idle"), 3000);
    } catch {
      setCopyState("error");
      setTimeout(() => setCopyState("idle"), 4000);
    }
  };

  const buttonPadding = compact ? "px-3 py-1.5 text-[11px]" : "px-3.5 py-2 text-xs";

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        {gmailComposeUrl ? (
          <a
            href={gmailComposeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 rounded-sm border border-[#dbe2ea] bg-white font-semibold text-[#062442] shadow-xs transition-colors hover:border-[#EA4335]/50 hover:bg-slate-50 ${buttonPadding}`}
          >
            <GmailIcon className="h-3.5 w-3.5 shrink-0" />
            <span>Open in Gmail</span>
            <ExternalLink className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
          </a>
        ) : null}

        <button
          type="button"
          onClick={() => void handleCopy()}
          className={`inline-flex items-center gap-1.5 rounded-sm border border-[#dbe2ea] bg-white font-semibold text-[#062442] shadow-xs transition-colors hover:border-[#062442]/40 hover:bg-slate-50 cursor-pointer ${buttonPadding}`}
        >
          {copyState === "copied" ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
              <span className="text-emerald-700">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0 text-[#ff8500]" aria-hidden="true" />
              <span>Copy Enquiry Details</span>
            </>
          )}
        </button>

        {mailtoFallbackUrl ? (
          <a
            href={mailtoFallbackUrl}
            className={`inline-flex items-center gap-1.5 rounded-sm border border-[#dbe2ea] bg-white font-medium text-[#334155] transition-colors hover:border-[#062442]/30 hover:bg-slate-50 md:hidden ${buttonPadding}`}
          >
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#ff8500]" aria-hidden="true" />
            <span>Open Email App</span>
          </a>
        ) : null}

        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className={`inline-flex items-center gap-1.5 rounded-sm bg-[#062442] font-semibold text-white transition-colors hover:bg-[#0d355e] cursor-pointer ${buttonPadding}`}
          >
            <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Retry</span>
          </button>
        ) : null}
      </div>

      {copyState === "error" ? (
        <p role="alert" className="text-[11px] font-medium text-red-700">
          Could not access your clipboard automatically. Please copy the details
          from the form manually.
        </p>
      ) : (
        <p
          className={`text-[11px] leading-snug ${
            compact ? "text-slate-300" : "text-[#4b5c6e]"
          }`}
        >
          <span className="md:hidden">
            Open Email App launches your mail client, or use Gmail / Copy if no
            app is configured. Nothing is sent automatically.
          </span>
          <span className="hidden md:inline">
            Open in Gmail launches a draft for you to review and press Send —
            nothing is sent automatically.
          </span>
        </p>
      )}
    </div>
  );
}
