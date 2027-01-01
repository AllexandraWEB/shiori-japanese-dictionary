import Link from "next/link";
import { PageContainer } from "@/src/components/(layout)/page-container";
import { SearchHeader } from "../_components/search-header";

export default function WordNotFound() {
  return (
    <>
      <SearchHeader query="" />
      <main id="main-content" className="my-10">
        <PageContainer className="space-y-3">
          <h1 className="text-3xl font-semibold">Dictionary entry not found</h1>
          <Link href="/dictionary" className="underline">
            Search the dictionary
          </Link>
        </PageContainer>
      </main>
    </>
  );
}
