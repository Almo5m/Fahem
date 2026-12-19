"use client";

import { useCallback, useEffect, useState } from "react";

/** Speaks English text with the browser's own voice (free). Returns false-y support on devices without it. */
export function useSpeech() {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
  }, []);

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  }, []);

  return { supported, speak };
}

interface RecognitionResult {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface RecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionResult) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type RecognitionConstructor = new () => RecognitionInstance;

function recognitionConstructor(): RecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const scope = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

/** Pronunciation check: listens once and returns what the browser heard. Optional, works mostly on Chrome for Android. */
export function useListening() {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    setSupported(recognitionConstructor() !== null);
  }, []);

  const listen = useCallback((): Promise<string | null> => {
    const Recognition = recognitionConstructor();
    if (!Recognition) return Promise.resolve(null);
    return new Promise((resolve) => {
      const recognition = new Recognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      let heard: string | null = null;
      recognition.onresult = (event) => {
        heard = event.results[0]?.[0]?.transcript ?? null;
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => {
        setListening(false);
        resolve(heard);
      };
      setListening(true);
      recognition.start();
    });
  }, []);

  return { supported, listening, listen };
}
