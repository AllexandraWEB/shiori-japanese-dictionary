import { ArrowRight, Search } from "lucide-react";
import { useId } from "react";
import { Button } from "../button";

export function DictionarySearch({
  initialQuery = "",
  inputId,
}: {
  initialQuery?: string;
  inputId?: string;
}) {
  const generatedId = useId();
  const id = inputId ?? generatedId;

  return (
    <form
      action="/dictionary"
      method="get"
      role="search"
      aria-label="Dictionary"
      className="flex w-full items-center rounded-full border border-neutral-500 focus-within:border-white min-h-[var(--search-height,3.75rem)] gap-[var(--search-gap,0.75rem)] p-[var(--search-padding,0.5rem)] text-[length:var(--search-font,1rem)]"
    >
      <Search aria-hidden="true" className="ml-2 size-5 shrink-0" />
      <label htmlFor={id} className="sr-only">
        Japanese or English search term
      </label>
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Search Japanese or English…"
        defaultValue={initialQuery}
        autoComplete="off"
        spellCheck={false}
        required
        className="min-w-0 flex-1 rounded-sm bg-transparent py-2 tracking-inherit placeholder:text-neutral-300"
      />
      <Button
        type="submit"
        size="icon"
        aria-label="Search dictionary"
        className="size-[var(--search-button-size,2.75rem)] rounded-full border-neutral-500 bg-neutral-800 text-white hover:bg-neutral-700 [&_svg]:size-5"
      >
        <ArrowRight aria-hidden="true" />
      </Button>
    </form>
  );
}
