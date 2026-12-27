"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  Mail,
  Mic,
  MicOff,
  Minus,
  Navigation,
  Phone,
  Send,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { COMPANY } from "@/lib/company";
import { WhatsAppIcon } from "../icons/WhatsAppIcon";
import type {
  AssistantResponsePayload,
  EnquiryDraft,
  NavTarget,
} from "@/lib/enquiry-schema";
import { useVoiceAssistant } from "@/hooks/useVoiceAssistant";
import { VoiceWaveform } from "./VoiceWaveform";
import { EnquiryPreviewCard } from "./EnquiryPreviewCard";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: "live" | "limited";
  suggestedSection?: NavTarget | null;
  followUpSuggestions?: string[];
  showEnquiryCard?: boolean;
}

interface MaasatiAiWidgetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const INITIAL_SUGGESTIONS = [
  "What manpower services do you offer?",
  "I need 50 skilled workers for my factory in Pune next month",
  "Blue-collar aur white-collar staffing ke baare mein bataiye",
  "Share office address & contact numbers",
];

function createWelcomeMessage(): ChatMessage {
  return {
    id: "welcome",
    role: "assistant",
    content:
      "Welcome to Maasati AI. Ask about our manpower supply services, industries, staffing categories, or describe your requirement in English, Hindi, or Hinglish to prepare a structured enquiry.",
    followUpSuggestions: INITIAL_SUGGESTIONS.slice(0, 3),
  };
}

export function MaasatiAiWidget({ open, onOpenChange }: MaasatiAiWidgetProps) {
  const prefersReducedMotion = useReducedMotion();
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    createWelcomeMessage(),
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modeNotice, setModeNotice] = useState<string | null>(null);
  const [assistantMode, setAssistantMode] = useState<"unknown" | "live" | "limited">(
    "unknown"
  );
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState(false);
  const [enquiryDraft, setEnquiryDraft] = useState<EnquiryDraft>({});
  const [showEnquiryCard, setShowEnquiryCard] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const voice = useVoiceAssistant();

  useEffect(() => {
    if (!open || minimized) return;
    messagesEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "end",
    });
  }, [messages, isLoading, showEnquiryCard, open, minimized, prefersReducedMotion]);

  const navigateToSection = (section: NavTarget) => {
    const id = section.replace(/^#/, "");
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
    if (window.innerWidth < 768) {
      setMinimized(true);
    }
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || isLoading) return;

    voice.stopListening();
    voice.setTranscript("");
    voice.setVoiceError(null);
    setError(null);
    setInput("");

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setIsLoading(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== "welcome")
        .slice(-14)
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: apiMessages,
          language: "auto",
          currentEnquiry: enquiryDraft,
        }),
      });

      const data = (await response.json()) as AssistantResponsePayload & {
        error?: string;
      };

      if (!response.ok) {
        setError(
          data.error || "Unable to get a response right now. Please try again."
        );
        return;
      }

      setAssistantMode(data.mode);
      setModeNotice(data.notice ?? null);

      if (data.extractedEnquiry) {
        setEnquiryDraft(data.extractedEnquiry);
      }
      if (data.shouldShowEnquiryCard) {
        setShowEnquiryCard(true);
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        mode: data.mode,
        suggestedSection: data.suggestedSection,
        followUpSuggestions: data.followUpSuggestions,
        showEnquiryCard: data.shouldShowEnquiryCard,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (voiceReplyEnabled && voice.synthesisSupported) {
        voice.speak(data.reply, data.detectedLanguage);
      }
    } catch {
      setError(
        "Network error while contacting Maasati AI. Please try again or call us directly."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage();
  };

  const handleClear = () => {
    voice.stopListening();
    voice.stopSpeaking();
    voice.setTranscript("");
    voice.setVoiceError(null);
    setMessages([createWelcomeMessage()]);
    setEnquiryDraft({});
    setShowEnquiryCard(false);
    setError(null);
    setInput("");
  };

  const handleToggleMic = () => {
    if (voice.isListening) {
      voice.stopListening();
    } else {
      voice.stopSpeaking();
      voice.startListening(input, (liveText) => {
        setInput(liveText);
      });
    }
  };

  const handleOpen = () => {
    setMinimized(false);
    onOpenChange(true);
  };

  const handleClose = () => {
    voice.stopListening();
    voice.stopSpeaking();
    setMinimized(false);
    onOpenChange(false);
  };

  return (
    <>
      {/* Floating Assistant Orb */}
      {!open || minimized ? (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5">
          {!open ? (
            <button
              type="button"
              onClick={handleOpen}
              className="hidden rounded-full border border-white/15 bg-[#062442]/92 px-3.5 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#0d355e] sm:inline-flex sm:items-center sm:gap-1.5 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#ff8500]" aria-hidden="true" />
              <span>Ask Maasati AI</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMinimized(false)}
              className="rounded-full border border-white/15 bg-[#062442]/95 px-3.5 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md cursor-pointer"
            >
              Resume Maasati AI
            </button>
          )}

          <button
            type="button"
            onClick={handleOpen}
            aria-label="Open Maasati AI assistant"
            className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#062442] via-[#0d355e] to-[#04192e] text-white shadow-[0_12px_32px_rgba(6,36,66,0.45)] ring-2 ring-[#ff8500]/70 transition-transform hover:scale-105 cursor-pointer"
          >
            <span
              className="animate-orb-pulse pointer-events-none absolute inset-0 rounded-full border-2 border-[#ff8500]"
              aria-hidden="true"
            />
            <Sparkles
              className="h-6 w-6 text-[#ff8500] transition-transform duration-300 group-hover:rotate-12"
              aria-hidden="true"
            />
          </button>
        </div>
      ) : null}

      {/* Glassmorphism Chat Drawer (full-screen on mobile) */}
      <AnimatePresence>
        {open && !minimized ? (
          <motion.aside
            role="dialog"
            aria-modal="false"
            aria-label="Maasati AI Assistant"
            initial={
              prefersReducedMotion
                ? undefined
                : { opacity: 0, y: 20, scale: 0.97 }
            }
            animate={
              prefersReducedMotion
                ? undefined
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? undefined
                : { opacity: 0, y: 18, scale: 0.97 }
            }
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="glass-dark fixed inset-0 z-[60] flex flex-col overflow-hidden text-white shadow-[0_24px_80px_rgba(0,0,0,0.55)] md:inset-auto md:bottom-5 md:right-5 md:h-[min(680px,calc(100vh-40px))] md:w-[420px] md:rounded-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/15 bg-[#04192e]/85 px-4 py-3.5">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#ff8500] to-[#d97000] text-[#062442] shadow-sm"
                  aria-hidden="true"
                >
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold leading-tight text-white">
                    Maasati AI
                  </h2>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    {assistantMode === "live"
                      ? "Live AI · English, Hindi & Hinglish"
                      : assistantMode === "limited"
                        ? "Limited Information Mode"
                        : "Manpower & Staffing Assistant"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {voice.synthesisSupported ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (voiceReplyEnabled) {
                        voice.stopSpeaking();
                      }
                      setVoiceReplyEnabled((prev) => !prev);
                    }}
                    aria-label={
                      voiceReplyEnabled
                        ? "Disable spoken AI replies"
                        : "Enable spoken AI replies"
                    }
                    title={
                      voiceReplyEnabled
                        ? "Voice replies ON"
                        : "Voice replies OFF"
                    }
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-sm transition-colors cursor-pointer ${
                      voiceReplyEnabled
                        ? "bg-[#ff8500]/20 text-[#ff9e33]"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {voiceReplyEnabled ? (
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear conversation"
                  title="Clear conversation"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setMinimized(true)}
                  aria-label="Minimize chat"
                  title="Minimize"
                  className="hidden h-8 w-8 items-center justify-center rounded-sm text-slate-300 transition-colors hover:bg-white/10 hover:text-white md:inline-flex cursor-pointer"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close Maasati AI"
                  title="Close"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Limited Info Mode Notice */}
            {modeNotice ? (
              <div className="border-b border-[#ff8500]/30 bg-[#ff8500]/12 px-4 py-2 text-[11px] leading-snug text-[#ffe2bf]">
                {modeNotice}
              </div>
            ) : null}

            {/* Messages */}
            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#ff8500] font-medium text-[#062442]"
                        : "border border-white/12 bg-white/[0.08] text-slate-100"
                    }`}
                  >
                    {msg.content}
                  </div>

                  {msg.role === "assistant" && msg.suggestedSection ? (
                    <button
                      type="button"
                      onClick={() => navigateToSection(msg.suggestedSection!)}
                      className="mt-2 inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-[#ffbf73] transition-colors hover:bg-white/15 cursor-pointer"
                    >
                      <span>
                        Go to {msg.suggestedSection.replace("#", "").toUpperCase()}
                      </span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ) : null}

                  {msg.role === "assistant" &&
                  msg.suggestedSection === "#contact" ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <a
                        href={COMPANY.phones[0].href}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10px] font-semibold text-white hover:border-[#ff8500]"
                      >
                        <Phone className="h-3 w-3 text-[#ff8500]" aria-hidden="true" />
                        <span>{COMPANY.phones[0].display}</span>
                      </a>
                      <a
                        href={COMPANY.phones[0].whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[#25D366]/40 bg-[#25D366]/15 px-2.5 py-1 text-[10px] font-semibold text-[#79f0a4] hover:bg-[#25D366]/25"
                      >
                        <WhatsAppIcon className="h-3 w-3 text-[#25D366]" />
                        <span>WhatsApp</span>
                      </a>
                      <a
                        href={COMPANY.email.href}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10px] font-semibold text-white hover:border-[#ff8500]"
                      >
                        <Mail className="h-3 w-3 text-[#ff8500]" aria-hidden="true" />
                        <span>Email</span>
                      </a>
                      <a
                        href={COMPANY.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10px] font-semibold text-white hover:border-[#ff8500]"
                      >
                        <Navigation className="h-3 w-3 shrink-0 text-[#ff8500]" aria-hidden="true" />
                        <span>Directions</span>
                      </a>
                    </div>
                  ) : null}

                  {msg.role === "assistant" &&
                  msg.followUpSuggestions &&
                  msg.followUpSuggestions.length > 0 &&
                  msg.id === messages[messages.length - 1]?.id ? (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {msg.followUpSuggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          disabled={isLoading}
                          onClick={() => void sendMessage(suggestion)}
                          className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1 text-left text-[11px] text-slate-200 transition-colors hover:border-[#ff8500]/60 hover:bg-[#ff8500]/15 hover:text-white cursor-pointer"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}

              {/* Structured Editable Enquiry Preview Card */}
              {showEnquiryCard ? (
                <EnquiryPreviewCard
                  draft={enquiryDraft}
                  onChange={setEnquiryDraft}
                />
              ) : null}

              {/* Typing indicator */}
              {isLoading ? (
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <div className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.08] px-3 py-2.5">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#ff8500] [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#ff8500] [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#ff8500]" />
                  </div>
                  <span className="text-[11px]">Thinking...</span>
                </div>
              ) : null}

              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-red-400/40 bg-red-500/15 p-2.5 text-xs text-red-100"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              ) : null}

              <div ref={messagesEndRef} />
            </div>

            {/* Active Voice Status Bar */}
            {voice.isListening || voice.isSpeaking || voice.voiceError ? (
              <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#04192e]/90 px-4 py-2 text-[11px]">
                {voice.isListening ? (
                  <VoiceWaveform active label="Listening (push-to-talk)..." />
                ) : voice.isSpeaking ? (
                  <VoiceWaveform active label="Speaking response..." />
                ) : (
                  <span className="text-amber-200">{voice.voiceError}</span>
                )}

                {voice.isSpeaking ? (
                  <button
                    type="button"
                    onClick={voice.stopSpeaking}
                    className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-white/10 px-2 py-1 text-[11px] font-semibold text-white hover:bg-white/20 cursor-pointer"
                  >
                    <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>Stop</span>
                  </button>
                ) : null}
              </div>
            ) : null}

            {/* Input Footer */}
            <div className="border-t border-white/15 bg-[#04192e]/95 px-3.5 py-3">
              <div className="mb-2 flex items-center justify-between text-[10px] text-slate-400">
                <span>
                  {voice.recognitionSupported
                    ? "Push-to-talk ready · Audio is never stored"
                    : "Voice input not supported in this browser — type below"}
                </span>
                {voice.recognitionSupported ? (
                  <button
                    type="button"
                    onClick={() =>
                      voice.setVoiceLang(
                        voice.voiceLang === "en-IN" ? "hi-IN" : "en-IN"
                      )
                    }
                    className="rounded-sm border border-white/15 px-1.5 py-0.5 font-semibold text-slate-200 hover:border-[#ff8500] hover:text-white cursor-pointer"
                  >
                    {voice.voiceLang === "en-IN" ? "EN / Hinglish" : "हिंदी"}
                  </button>
                ) : null}
              </div>

              <form onSubmit={handleSubmit} className="flex items-end gap-2">
                {voice.recognitionSupported ? (
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    aria-label={
                      voice.isListening ? "Stop recording" : "Start voice input"
                    }
                    title={
                      voice.isListening ? "Stop listening" : "Push to talk"
                    }
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border transition-colors cursor-pointer ${
                      voice.isListening
                        ? "border-[#ff8500] bg-[#ff8500] text-[#062442]"
                        : "border-white/15 bg-white/[0.06] text-slate-200 hover:border-[#ff8500]/60 hover:text-white"
                    }`}
                  >
                    {voice.isListening ? (
                      <MicOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Mic className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                ) : null}

                <textarea
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void sendMessage();
                    }
                  }}
                  maxLength={1500}
                  placeholder="Ask in English, Hindi, or Hinglish..."
                  aria-label="Message Maasati AI"
                  className="max-h-28 min-h-[40px] flex-1 resize-none rounded-sm border border-white/15 bg-white/[0.06] px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-[#ff8500] focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  aria-label="Send message"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#ff8500] text-[#062442] transition-colors hover:bg-[#e07500] hover:text-white disabled:opacity-45 cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </motion.aside>
        ) : null}
      </AnimatePresence>
    </>
  );
}
