"use client";

import { Menu } from "@base-ui/react/menu";
import { Bookmark, MoreVertical, Share2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import type { DictionaryEntry } from "@/src/types/dictionary";

export function WordActions({ entry }: { entry: DictionaryEntry }) {
  const [feedback, setFeedback] = useState("");
  const itemClass =
    "block w-full cursor-default rounded-md px-3 py-2 text-sm outline-none data-highlighted:bg-neutral-800";
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback("Copied to clipboard.");
    } catch {
      setFeedback("Clipboard unavailable.");
    }
  }
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${entry.word} · Shiori`, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    await copy(url);
  }
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1">
      <Button
        variant="ghost"
        size="icon"
        disabled
        aria-label="Bookmark unavailable"
      >
        <Bookmark />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={share}
        aria-label="Share word"
      >
        <Share2 />
      </Button>
      <Menu.Root>
        <Menu.Trigger
          render={
            <Button variant="ghost" size="icon" aria-label="Word actions" />
          }
        >
          <MoreVertical />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner align="end" sideOffset={6} className="z-30">
            <Menu.Popup className="min-w-44 rounded-xl border border-neutral-600 bg-neutral-950 p-1.5">
              <Menu.Item className={itemClass} onClick={() => copy(entry.word)}>
                Copy Japanese word
              </Menu.Item>
              {entry.reading && (
                <Menu.Item
                  className={itemClass}
                  onClick={() => copy(entry.reading)}
                >
                  Copy reading
                </Menu.Item>
              )}
              <Menu.Item
                className={itemClass}
                onClick={() =>
                  copy(
                    entry.senses
                      .map(({ definitions }) => definitions.join(", "))
                      .join("\n"),
                  )
                }
              >
                Copy definitions
              </Menu.Item>
              <Menu.Item className={itemClass} onClick={share}>
                Share word
              </Menu.Item>
              <Menu.LinkItem className={itemClass} href={entry.sourceUrl}>
                Open in {entry.source}
              </Menu.LinkItem>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      <span
        role="status"
        className={feedback ? "text-xs text-neutral-300" : "sr-only"}
      >
        {feedback}
      </span>
    </div>
  );
}
