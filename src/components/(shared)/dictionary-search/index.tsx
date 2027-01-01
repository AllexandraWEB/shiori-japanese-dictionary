"use client";

import Form from "next/form";
import { ArrowRight, Search, X } from "lucide-react";
import { useId, useRef, useState, useEffect } from "react";
import { normalizeQuery, QUERY_MAX_LENGTH } from "@/src/lib/japanese/query";
import { cn } from "@/src/lib/utils";
import { Button } from "../../ui/button";
import { useRouter } from "next/navigation";

type Suggestion = {
  id: string;
  word: string;
  reading: string | null;
  gloss: string;
}

export function DictionarySearch({
  initialQuery = "",
  inputId,
  placeholder = "Search Japanese or English…",
  variant = "hero",
}: {
  initialQuery?: string;
  inputId?: string;
  placeholder?: string;
  variant?: "hero" | "header";
}) {
  const generatedId = useId();
  const id = inputId ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  const isHeader = variant === "header";

  const router = useRouter();
  const listId = `${id}-suggestions`;

  const [value, setValue] = useState(initialQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [isComposing, setIsComposing] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [result, setResult] = useState<{
    query: string;
    suggestions: Suggestion[];
  }>();

  const query = normalizeQuery(value);
  const suggestions =
    isOpen && !isComposing && result?.query === query
      ? result.suggestions
      : [];
  const activeSuggestion = suggestions[activeIndex];

  useEffect(() => {
    if (!query || !isOpen || isComposing) return;

    const controller = new AbortController();
    const params = new URLSearchParams({ q: query });

    const timeout = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/dictionary/suggestions?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;

        const data: { suggestions: Suggestion[] } = await response.json();

        if (!controller.signal.aborted) {
          setResult({ query, suggestions: data.suggestions });
        }
      } catch {
        // The form can still submit a full search if suggestions fail.
      }
    }, 200);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query, isOpen, isComposing]);

  function closeSuggestions() {
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function selectSuggestion(suggestion: Suggestion) {
    setValue(suggestion.word);
    closeSuggestions();
    router.push(`/dictionary/${encodeURIComponent(suggestion.id)}`);
  }

  return (
    <Form
      action="/dictionary"
      role="search"
      aria-label="Dictionary"
      onSubmit={(event) => {
        const input = inputRef.current;
        if (!input) return;

        if (isComposing) {
          event.preventDefault();
          return;
        }

        const normalized = normalizeQuery(input.value);
        const isEmpty = !normalized;

        input.setCustomValidity(isEmpty ? "Enter a search term." : "");

        if (isEmpty) {
          event.preventDefault();
          input.reportValidity();
          return;
        }

        input.value = normalized;
        setValue(normalized);
        closeSuggestions();
      }}
      className={cn(
        "flex w-full min-w-0 items-center rounded-full border border-neutral-500",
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
        placeholder={placeholder}
        value={value}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={suggestions.length > 0}
        aria-controls={suggestions.length > 0 ? listId : undefined}
        aria-activedescendant={
          activeSuggestion ? `${listId}-${activeIndex}` : undefined
        }
        onChange={(event) => {
          event.currentTarget.setCustomValidity("");
          setValue(event.currentTarget.value);
          setActiveIndex(-1);
          setIsOpen(true);
        }}
        onBlur={closeSuggestions}
        onCompositionStart={() => {
          setIsComposing(true);
          setActiveIndex(-1);
        }}
        onCompositionEnd={(event) => {
          setValue(event.currentTarget.value);
          setIsComposing(false);
          setIsOpen(true);
        }}
        onKeyDown={(event) => {
          if (isComposing || event.nativeEvent.isComposing) return;

          if (event.key === "Escape" && isOpen) {
            event.preventDefault();
            closeSuggestions();
            return;
          }

          if (event.key === "Enter" && activeSuggestion) {
            event.preventDefault();
            selectSuggestion(activeSuggestion);
            return;
          }

          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          if (!query) return;

          event.preventDefault();
          setIsOpen(true);

          if (suggestions.length === 0) return;

          setActiveIndex((index) => {
            if (event.key === "ArrowDown") {
              return (index + 1) % suggestions.length;
            }

            return index <= 0 ? suggestions.length - 1 : index - 1;
          });
        }}
        autoComplete="off"
        spellCheck={false}
        required
        maxLength={QUERY_MAX_LENGTH}
        className="min-w-0 flex-1 rounded-sm bg-transparent py-2 tracking-inherit outline-none placeholder:text-neutral-300 [&::-webkit-search-cancel-button]:hidden"
      />
      {isHeader ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-10 rounded-full"
          aria-label="Clear search"
          onClick={() => {
            inputRef.current?.setCustomValidity("");
            setValue("");
            closeSuggestions();
            inputRef.current?.focus();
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
      {suggestions.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Dictionary suggestions"
          className="absolute inset-x-0 bottom-full z-30 mb-2 max-h-80 space-y-1 overflow-y-auto rounded-2xl border border-neutral-700 bg-neutral-900 p-2 shadow-lg"
        >
          {suggestions.map((suggestion, index) => (
            <li
              key={suggestion.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectSuggestion(suggestion)}
              className={cn(
                "cursor-pointer rounded-xl px-4 py-2 hover:bg-neutral-800",
                index === activeIndex && "bg-neutral-700",
              )}
            >
              <span lang="ja" className="font-medium">
                {suggestion.word}
              </span>
              {suggestion.reading && suggestion.reading !== suggestion.word && (
                <span lang="ja" className="ml-2 text-sm text-neutral-300">
                  {suggestion.reading}
                </span>
              )}
              {suggestion.gloss && (
                <span className="block truncate text-sm text-neutral-400">
                  {suggestion.gloss}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </Form>
  );
}
