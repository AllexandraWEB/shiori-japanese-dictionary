"use client";

import { Menu } from "@base-ui/react/menu";
import { Bookmark, List, MoreVertical } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";

export function ResultActions({
  word,
  reading,
  definitions,
  wordUrl,
  sentencesUrl,
}: {
  word: string;
  reading: string;
  definitions: string;
  wordUrl: string;
  sentencesUrl: string;
}) {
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

  return (
    <>
      <div className="absolute top-[clamp(0.75rem,1.6vw,1.5rem)] right-[clamp(0.75rem,1.6vw,1.5rem)] flex gap-1">
        <Button
          type="button"
          disabled
          variant="ghost"
          size="icon"
          aria-label="Bookmark unavailable"
          className="size-10 rounded-full"
        >
          <Bookmark aria-hidden="true" />
        </Button>
        <Menu.Root>
          <Menu.Trigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Actions for ${word}`}
                className="size-10 rounded-full"
              />
            }
          >
            <MoreVertical aria-hidden="true" />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner align="end" sideOffset={6} className="z-30">
              <Menu.Popup className="min-w-40 rounded-xl border border-neutral-600 bg-neutral-950 p-1.5 text-white shadow-xl">
                <Menu.Item
                  className={itemClass}
                  onClick={() => void copy(word)}
                >
                  Copy Japanese word
                </Menu.Item>
                {reading && (
                  <Menu.Item
                    className={itemClass}
                    onClick={() => void copy(reading)}
                  >
                    Copy reading
                  </Menu.Item>
                )}
                <Menu.Item
                  className={itemClass}
                  onClick={() => void copy(definitions)}
                >
                  Copy definitions
                </Menu.Item>
                <Menu.LinkItem
                  render={<Link href={wordUrl} prefetch={false} />}
                  className={itemClass}
                >
                  Open word details
                </Menu.LinkItem>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>
      <Link
        href={sentencesUrl}
        prefetch={false}
        className="order-2 inline-flex min-h-10 items-center gap-2 self-end rounded-sm px-2 text-sm text-neutral-200 hover:text-white"
      >
        <List aria-hidden="true" size={17} /> Sentences
      </Link>
      <span
        role="status"
        className={
          feedback ? "order-3 text-right text-xs text-neutral-300" : "sr-only"
        }
      >
        {feedback}
      </span>
    </>
  );
}
