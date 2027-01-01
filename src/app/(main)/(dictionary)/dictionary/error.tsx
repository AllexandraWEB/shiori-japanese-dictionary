"use client";

import { PageContainer } from "@/src/components/(layout)/page-container";
import { Button } from "@/src/components/ui/button";
import { SearchHeader } from "./_components/search-header";

export default function DictionaryError({ reset }: { reset: () => void }) {
  return (
    <>
      <SearchHeader query="" />
      <main id="main-content">
        <PageContainer className="space-y-4 py-10 text-center">
          <h1 className="text-3xl font-semibold">
            Dictionary temporarily unavailable
          </h1>
          <Button type="button" onClick={reset}>
            Try again
          </Button>
        </PageContainer>
      </main>
    </>
  );
}
