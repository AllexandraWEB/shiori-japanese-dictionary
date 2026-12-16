import type { Metadata } from "next";
import { PageContainer } from "@/src/components/layout/page-container";
import { DictionarySearch } from "@/src/components/ui/dictionary-search";

export const metadata: Metadata = { title: "Dictionary" };

export default async function DictionaryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";

  return (
    <PageContainer className="space-y-6">
      <h1 className="text-5xl font-medium">Dictionary</h1>
      <DictionarySearch key={query} initialQuery={query} />
      {query && (
        <p className="wrap-anywhere">
          Search for <bdi>“{query}”</bdi>
        </p>
      )}
      <p className="text-neutral-300">
        Dictionary results are coming in a later update.
      </p>
    </PageContainer>
  );
}
