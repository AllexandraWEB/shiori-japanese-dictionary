"use client";

import Form from "next/form";
import { ArrowRight, Search, X } from "lucide-react";
import { useId, useRef } from "react";
import { normalizeQuery, QUERY_MAX_LENGTH } from "@/src/lib/japanese/query";
import { cn } from "@/src/lib/utils";
import { Button } from "../button";

export function DictionarySearch({
  initialQuery = "",
  inputId,
  variant = "hero",
}: {
  initialQuery?: string;
  inputId?: string;
  variant?: "hero" | "header";
}) {
  const generatedId = useId();
  const id = inputId ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  const isHeader = variant === "header";

  return (
    <Form
      action="/dictionary"
      role="search"
      aria-label="Dictionary"
      onSubmit={(event) => {
        const input = inputRef.current;
        if (!input) return;

        input.value = normalizeQuery(input.value);
        if (!input.value) {
          event.preventDefault();
          input.reportValidity();
        }
      }}
      className={cn(
        "flex w-full min-w-0 items-center rounded-full border border-neutral-500 focus-within:border-white",
        isHeader
          ? "min-h-13 gap-2 px-2 text-base sm:text-lg"
          : "min-h-[var(--search-height,3.75rem)] gap-[var(--search-gap,0.75rem)] p-[var(--search-padding,0.5rem)] text-[length:var(--search-font,1rem)]",
      )}
    >
      {isHeader ? (
        <Button
          type="submit"
          variant="ghost"
          size="icon"
          aria-label="Search dictionary"
          className="size-10 rounded-full"
        >
          <Search aria-hidden="true" className="size-5" />
        </Button>
      ) : (
        <Search aria-hidden="true" className="ml-2 size-5 shrink-0" />
      )}
      <label htmlFor={id} className="sr-only">
        Japanese or English search term
      </label>
      <input
        ref={inputRef}
        id={id}
        name="q"
        type="search"
        placeholder="Search Japanese or English…"
        defaultValue={initialQuery}
        autoComplete="off"
        spellCheck={false}
        required
        maxLength={QUERY_MAX_LENGTH}
        className="min-w-0 flex-1 rounded-sm bg-transparent py-2 tracking-inherit placeholder:text-neutral-300 [&::-webkit-search-cancel-button]:hidden"
      />
      {isHeader ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-10 rounded-full"
          aria-label="Clear search"
          onClick={() => {
            if (!inputRef.current) return;
            inputRef.current.value = "";
            inputRef.current.focus();
          }}
        >
          <X aria-hidden="true" className="size-5" />
        </Button>
      ) : (
        <Button
          type="submit"
          size="icon"
          aria-label="Search dictionary"
          className="size-[var(--search-button-size,2.75rem)] rounded-full border-neutral-500 bg-neutral-800 text-white hover:bg-neutral-700 [&_svg]:size-5"
        >
          <ArrowRight aria-hidden="true" />
        </Button>
      )}
    </Form>
  );
}
