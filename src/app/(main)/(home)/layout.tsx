import type { ReactNode } from "react";
import { Header } from "@/src/components/layout/header";

export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="main-content" className="my-[clamp(1.75rem,3.8vw,5rem)]">
        {children}
      </main>
    </>
  );
}
