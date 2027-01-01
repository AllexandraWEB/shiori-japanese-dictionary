"use client";

import Link from "next/link";
import { PageContainer } from "@/src/components/(layout)/page-container";
import { Button } from "@/src/components/ui/button";

export default function WordError({ reset }: { reset: () => void }) {
  return (
    <main id="main-content" className="my-10">
      <PageContainer className="space-y-3">
        <h1 className="text-3xl font-semibold">Dictionary entry unavailable</h1>
        <p className="text-neutral-300">
          The dictionary provider could not load this entry.
        </p>
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={reset}>
            Retry
          </Button>
          <Link href="/dictionary" className="underline">
            Search the dictionary
          </Link>
        </div>
      </PageContainer>
    </main>
  );
}
