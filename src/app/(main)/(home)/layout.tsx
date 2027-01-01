import type { ReactNode } from "react";

export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main-content" className="my-[clamp(1.75rem,3.8vw,5rem)]">
      {children}
    </main>
  );
}
