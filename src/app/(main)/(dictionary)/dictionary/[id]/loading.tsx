import { PageContainer } from "@/src/components/(layout)/page-container";
import { SearchHeader } from "../_components/search-header";

export default function Loading() {
  return (
    <>
      <SearchHeader query="" />
      <main id="main-content" className="my-10">
        <PageContainer>
          <p
            role="status"
            className="rounded-2xl border border-neutral-700 p-6 text-neutral-300"
          >
            Loading dictionary entry…
          </p>
        </PageContainer>
      </main>
    </>
  );
}
