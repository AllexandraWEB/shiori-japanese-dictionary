"use client";

const subscribers = new Set<() => void>();
let japaneseVoice: SpeechSynthesisVoice | undefined;

function updateVoice() {
  const voices = window.speechSynthesis
    .getVoices()
    .filter((voice) => /^ja(?:[-_]|$)/i.test(voice.lang));
  const preferred = voices.find((voice) => voice.localService) ?? voices[0];
  if (preferred?.voiceURI === japaneseVoice?.voiceURI) return;

  japaneseVoice = preferred;
  subscribers.forEach((notify) => notify());
}

export function subscribeToJapaneseVoice(notify: () => void) {
  if (!("speechSynthesis" in window)) return () => {};

  subscribers.add(notify);
  if (subscribers.size === 1) {
    window.speechSynthesis.addEventListener("voiceschanged", updateVoice);
    updateVoice();
  }

  return () => {
    subscribers.delete(notify);
    if (!subscribers.size)
      window.speechSynthesis.removeEventListener("voiceschanged", updateVoice);
  };
}

export const getJapaneseVoice = () => japaneseVoice;
export const getServerVoice = () => undefined;
