import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PageContainer } from "../page-container";
import { MobileNavigation } from "./mobile-navigation";
import { Navigation } from "./navigation";

export function Header() {
  return (
    <header>
      <PageContainer className="pt-4">
        <div className="relative grid grid-cols-[1fr_auto_auto] items-center rounded-[9px] border border-neutral-400 min-[800px]:grid-cols-[1fr_auto_1fr]">
          <Link
            href="/"
            className="flex min-h-11 w-fit items-center gap-2 rounded-lg px-3 font-semibold"
            aria-label="Shiori home"
          >
            <span aria-hidden="true" className="flex">
              <span className="size-3.5 rounded-full bg-current" />
              <span className="-ml-0.5 size-3.5 rounded-full bg-current" />
            </span>
            Shiori
          </Link>
          <nav
            aria-label="Main navigation"
            className="hidden min-[800px]:block"
          >
            <Navigation />
          </nav>
          <Link
            href="/#word-search"
            className="flex min-h-11 items-center gap-2 justify-self-end rounded-lg border-neutral-400 px-3 text-sm transition-colors hover:bg-neutral-900 min-[800px]:border-l min-[800px]:px-5"
          >
            Search words <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
          <MobileNavigation />
        </div>
      </PageContainer>
    </header>
  );
}
