"use client";

import { Menu } from "lucide-react";
import { useRef } from "react";
import { Navigation } from "./navigation";

export function MobileNavigation() {
  const details = useRef<HTMLDetailsElement>(null);

  return (
    <details
      ref={details}
      className="group min-[800px]:hidden"
      onKeyDown={(event) => {
        if (event.key === "Escape" && details.current?.open) {
          details.current.open = false;
          details.current.querySelector("summary")?.focus();
        }
      }}
    >
      <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-md hover:bg-neutral-900 [&::-webkit-details-marker]:hidden">
        <Menu aria-hidden="true" size={20} />
        <span className="sr-only">Navigation menu</span>
      </summary>
      <nav
        aria-label="Main navigation"
        className="absolute inset-x-0 top-full z-10 mt-2 rounded-lg border border-neutral-600 bg-black p-2"
        onClick={(event) => {
          if (
            event.target instanceof Element &&
            event.target.closest("a") &&
            details.current
          ) {
            details.current.open = false;
          }
        }}
      >
        <Navigation />
      </nav>
    </details>
  );
}
