import Link from "next/link";
import { navigationLinks } from "../navigation-links";

export function Navigation() {
  return (
    <ul className="flex flex-col gap-1 min-[800px]:flex-row min-[800px]:items-center min-[800px]:gap-[clamp(1rem,3vw,3rem)]">
      {navigationLinks.map(({ href, label }) => (
        <li key={href}>
          <Link
            className="block rounded-sm px-2 py-2 transition-colors hover:text-neutral-400"
            href={href}
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
