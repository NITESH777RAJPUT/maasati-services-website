"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
}

export type VoiceLanguage = "en-IN" | "hi-IN";

function joinTranscriptParts(prefix: string, spoken: string): string {
  const cleanPrefix = prefix.trim();
  const cleanSpoken = spoken.trim();
  if (!cleanPrefix) return cleanSpoken;
  if (!cleanSpoken) return cleanPrefix;
  return `${cleanPrefix} ${cleanSpoken}`;
}

export function useVoiceAssistant() {
  const [recognitionSupported, setRecognitionSupported] = useState(false);
  const [synthesisSupported, setSynthesisSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceLang, setVoiceLang] = useState<VoiceLanguage>("en-IN");

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const baseTextRef = useRef("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const win = window as WindowWithSpeech;
    setRecognitionSupported(
      Boolean(win.SpeechRecognition || win.webkitSpeechRecognition)
    );
    setSynthesisSupported(
      Boolean(
        "speechSynthesis" in window &&
          typeof SpeechSynthesisUtterance !== "undefined"
      )
    );

    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore cleanup errors
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore if already stopped
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(
    (
      existingInput = "",
      onLiveUpdate?: (text: string) => void
    ) => {
      setVoiceError(null);
      if (typeof window === "undefined") return;

      const win = window as WindowWithSpeech;
      const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (!Ctor) {
        setVoiceError(
          "Voice input is not supported in this browser. Please type your message instead."
        );
        return;
      }

      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore abort errors
      }

      baseTextRef.current = existingInput;

      const recognition = new Ctor();
      // Real-time Google Voice Typing behavior: continuous + immediate interim results.
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = voiceLang;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceError(null);
      };

      recognition.onresult = (event) => {
        // Rebuild deterministically from event.results[0..length-1] to prevent
        // duplicated final chunks or repeated sentences across mobile/desktop browsers.
        let finalText = "";
        let interimText = "";

        for (let i = 0; i < event.results.length; i += 1) {
          const result = event.results[i];
          const piece = (result[0]?.transcript ?? "").trim();
          if (!piece) continue;
          if (result.isFinal) {
            finalText = finalText ? `${finalText} ${piece}` : piece;
          } else {
            interimText = interimText ? `${interimText} ${piece}` : piece;
          }
        }

        const spoken = [finalText, interimText].filter(Boolean).join(" ");
        const combined = joinTranscriptParts(baseTextRef.current, spoken);

        // Push immediately without debounce or artificial timers.
        setTranscript(combined);
        if (onLiveUpdate) {
          onLiveUpdate(combined);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (
          event.error === "not-allowed" ||
          event.error === "service-not-allowed"
        ) {
          setVoiceError(
            "Microphone access was denied. Enable microphone permission in your browser settings or type your message."
          );
        } else if (event.error === "no-speech") {
          setVoiceError(
            "No speech was detected. Please try again or type your message."
          );
        } else if (event.error === "audio-capture") {
          setVoiceError("No microphone was found on this device.");
        } else if (event.error !== "aborted") {
          setVoiceError(
            "Voice recognition could not complete. Please type your message."
          );
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        setIsListening(false);
        setVoiceError("Could not start voice recording. Please try again.");
      }
    },
    [voiceLang]
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string, preferredLang?: "en" | "hi" | "hinglish") => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      window.speechSynthesis.cancel();

      const cleaned = text.replace(/\s+/g, " ").trim();
      if (!cleaned) return;

      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.lang = preferredLang === "hi" ? "hi-IN" : voiceLang;
      // Original natural AI text-to-speech reading speed preserved.
      utterance.rate = 0.98;
      utterance.pitch = 1;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [voiceLang]
  );

  return {
    recognitionSupported,
    synthesisSupported,
    isListening,
    isSpeaking,
    transcript,
    setTranscript,
    voiceError,
    setVoiceError,
    voiceLang,
    setVoiceLang,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}
