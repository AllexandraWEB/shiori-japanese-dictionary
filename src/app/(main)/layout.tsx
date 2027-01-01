import type { ReactNode } from "react";
import { Footer } from "@/src/components/(layout)/footer";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-20 focus:rounded-md focus:bg-white focus:p-3 focus:text-black"
      >
        Skip to content
      </a>
      {children}
      <Footer />
    </>
  );
}
