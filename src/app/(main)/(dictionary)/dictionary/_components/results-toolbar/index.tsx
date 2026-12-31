import Link from "next/link";
import { cn } from "@/src/lib/utils";
import {
  dictionaryHref,
  resultTabs,
  type ResultTab,
  type SearchOptions,
} from "../../_utils/search-params";
import { FilterPopover } from "./filter-popover";

export function ResultsToolbar({
  options,
  counts,
  partsOfSpeech,
}: {
  options: SearchOptions;
  counts: Record<ResultTab, number>;
  partsOfSpeech: string[];
}) {
  return (
    <div className="flex min-w-0 items-center gap-2 sm:gap-4">
      <nav
        aria-label="Result categories"
        className="min-w-0 flex-1 overflow-x-auto p-1"
      >
        <ul className="flex w-max items-center gap-2 sm:gap-3">
          {resultTabs.map(([key, label]) => (
            <li key={key}>
              <Link
                href={dictionaryHref({ ...options, tab: key })}
                prefetch={false}
                aria-current={key === options.tab ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1 rounded-full border px-4 text-sm whitespace-nowrap transition-colors sm:px-6 sm:text-base",
                  key === options.tab
                    ? "border-indigo-300/50 bg-indigo-400/20 text-indigo-100"
                    : "border-neutral-600 hover:bg-neutral-900",
                )}
              >
                {label} ({counts[key]})
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <FilterPopover
        key={dictionaryHref(options)}
        options={options}
        partsOfSpeech={partsOfSpeech}
      />
    </div>
  );
}
