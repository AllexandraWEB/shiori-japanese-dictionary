import Link from "next/link";
import { navigationLinks } from "../navigation-links";
import { PageContainer } from "../page-container";
import { FooterWordmark } from "./footer-wordmark";

export function Footer() {
  return (
    <footer id="about">
      <PageContainer className="pb-6">
        <div className="overflow-hidden rounded-[clamp(1.25rem,2.4vw,2.5rem)] bg-(--surface-white) px-[clamp(1.25rem,9%,12rem)] pt-[clamp(2rem,6.6vw,9rem)] text-black">
          <div className="@container">
            <div className="grid gap-x-6 gap-y-7 pb-[clamp(2rem,4vw,5rem)] text-sm leading-relaxed min-[641px]:grid-cols-[2fr_1fr_1fr] min-[1200px]:text-base">
              <p>
                Shiori is a Japanese–English dictionary and reference for
                looking up words, exploring characters, and reading Japanese in
                context.
              </p>
              <nav aria-label="Footer navigation">
                <h2 className="mb-2 font-semibold">Explore</h2>
                <ul className="space-y-2">
                  {navigationLinks.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="rounded-sm underline-offset-4 hover:underline"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div>
                <h2 className="mb-2 font-semibold">Search in</h2>
                <p>
                  Japanese or English
                  <br />
                  Kanji, kana, or romaji
                </p>
              </div>
            </div>
            <FooterWordmark />
          </div>
        </div>
      </PageContainer>
    </footer>
  );
}
