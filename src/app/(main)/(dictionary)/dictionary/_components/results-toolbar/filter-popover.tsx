"use client";

import { Popover } from "@base-ui/react/popover";
import { SlidersHorizontal } from "lucide-react";
import Form from "next/form";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import type { SearchOptions } from "../../_utils/search-params";

export function FilterPopover({
  options,
  partsOfSpeech,
}: {
  options: SearchOptions;
  partsOfSpeech: string[];
}) {
  const [open, setOpen] = useState(false);
  const count =
    Number(options.common) +
    Number(!!options.jlpt) +
    Number(!!options.partOfSpeech);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        render={
          <Button
            variant="outline"
            aria-label={count ? `Filter, ${count} active` : "Filter"}
            className="min-h-11 rounded-full border-neutral-600 px-3 sm:px-5"
          />
        }
      >
        <SlidersHorizontal aria-hidden="true" />
        <span className="hidden sm:inline">Filter</span>
        {count > 0 && <span aria-hidden="true">{count}</span>}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={8} className="z-30">
          <Popover.Popup className="w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-neutral-600 bg-neutral-950 p-4 text-white shadow-xl">
            <Popover.Title className="font-semibold">
              Filter results
            </Popover.Title>
            <Popover.Description className="mt-1 text-sm text-neutral-300">
              Filters apply page by page. Applying starts at page 1.
            </Popover.Description>
            <Form
              action="/dictionary"
              onSubmit={() => setOpen(false)}
              className="mt-4 grid gap-3 text-sm"
            >
              <input type="hidden" name="q" value={options.query} />
              {options.tab !== "all" && (
                <input type="hidden" name="tab" value={options.tab} />
              )}
              <label className="flex min-h-8 items-center gap-2">
                <input
                  type="checkbox"
                  name="common"
                  value="1"
                  defaultChecked={options.common}
                  className="size-4 accent-indigo-300"
                />{" "}
                Common words only
              </label>
              <label className="grid gap-1">
                Estimated JLPT
                <select
                  name="jlpt"
                  defaultValue={options.jlpt ?? ""}
                  className="h-10 rounded-lg border border-neutral-600 bg-black px-2"
                >
                  <option value="">Any level</option>
                  {[5, 4, 3, 2, 1].map((level) => (
                    <option key={level} value={level}>
                      N{level}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1">
                Part of speech
                <select
                  name="pos"
                  defaultValue={options.partOfSpeech}
                  className="h-10 w-full rounded-lg border border-neutral-600 bg-black px-2"
                >
                  <option value="">Any part of speech</option>
                  {partsOfSpeech.map((part) => (
                    <option key={part}>{part}</option>
                  ))}
                </select>
              </label>
              <Button type="submit" className="h-10 rounded-full">
                Apply filters
              </Button>
            </Form>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
