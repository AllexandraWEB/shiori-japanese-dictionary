"use client";

import { Volume2 } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/src/components/ui/button";
import type { AudioSource } from "@/src/types/dictionary";
import {
  getJapaneseVoice,
  getServerVoice,
  subscribeToJapaneseVoice,
} from "./japanese-voice";

let activeRecording: HTMLAudioElement | undefined;

export function AudioPlayer({
  text,
  source,
  showUnavailable = false,
}: {
  text: string;
  source: AudioSource;
  showUnavailable?: boolean;
}) {
  const voice = useSyncExternalStore(
    subscribeToJapaneseVoice,
    getJapaneseVoice,
    getServerVoice,
  );
  const ownRecording = useRef<HTMLAudioElement>(undefined);
  const [error, setError] = useState(false);

  useEffect(() => {
    return () => {
      ownRecording.current?.pause();
      if (ownRecording.current === activeRecording) activeRecording = undefined;
    };
  }, []);

  if (source.type === "tts" && !voice) {
    return showUnavailable ? (
      <span className="text-sm text-neutral-300">
        Pronunciation audio is unavailable on this device.
      </span>
    ) : null;
  }
  const label = source.type === "recording" ? source.provider : "Synthesized";

  function play() {
    setError(false);
    activeRecording?.pause();
    window.speechSynthesis?.cancel();

    if (source.type === "recording") {
      const recording = new Audio(source.url);
      ownRecording.current = recording;
      activeRecording = recording;
      void recording.play().catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === "AbortError")
          return;
        setError(true);
      });
    } else if (voice) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = voice.lang;
      utterance.voice = voice;
      utterance.onerror = (event) => {
        if (event.error !== "interrupted" && event.error !== "canceled")
          setError(true);
      };
      window.speechSynthesis.speak(utterance);
    }
  }

  return (
    <span>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-9 text-neutral-200"
        aria-label={
          source.type === "recording"
            ? `Play recording from ${source.provider}`
            : "Play synthesized Japanese pronunciation"
        }
        onClick={play}
      >
        <Volume2 aria-hidden="true" /> {label}
      </Button>
      {error && (
        <span role="status" className="block text-xs text-neutral-300">
          Pronunciation unavailable.
        </span>
      )}
    </span>
  );
}
