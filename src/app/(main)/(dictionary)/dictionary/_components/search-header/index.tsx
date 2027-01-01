import Link from "next/link";
import { Bookmark, UserRound } from "lucide-react";
import { PageContainer } from "@/src/components/(layout)/page-container";
import { DictionarySearch } from "@/src/components/(shared)/dictionary-search";
import { Button } from "@/src/components/ui/button";
import { gasoekOne } from "@/src/lib/fonts";

export function SearchHeader({ query }: { query: string }) {
  return (
    <header className="sticky top-0 z-20 bg-black/95 backdrop-blur-md">
      <PageContainer className="grid grid-cols-[1fr_auto] items-center gap-x-[clamp(1rem,6vw,7rem)] gap-y-3 py-3 md:grid-cols-[auto_minmax(0,1fr)_auto] md:py-6">
        <Link
          href="/"
          aria-label="Shiori Japanese Dictionary home"
          className="flex w-fit items-center gap-3 rounded-sm"
        >
          <div
            className={`${gasoekOne.className} text-3xl leading-[0.86] tracking-normal`}
          >
            Shiori
          </div>
        </Link>
        <div className="col-span-2 row-start-2 min-w-0 md:col-span-1 md:col-start-2 md:row-start-1">
          <DictionarySearch key={query} initialQuery={query} variant="header" />
        </div>
        <div className="col-start-2 row-start-1 flex justify-end gap-2 md:col-start-3 md:gap-3">
          <Button
            type="button"
            disabled
            size="icon"
            aria-label="Bookmarks unavailable"
            className="size-10 rounded-full bg-white text-black disabled:opacity-70 sm:size-11"
          >
            <Bookmark aria-hidden="true" />
          </Button>
          <Button
            type="button"
            disabled
            size="icon"
            aria-label="Account unavailable"
            className="size-10 rounded-full bg-white text-black disabled:opacity-70 sm:size-11"
          >
            <UserRound aria-hidden="true" />
          </Button>
        </div>
      </PageContainer>
    </header>
  );
}
