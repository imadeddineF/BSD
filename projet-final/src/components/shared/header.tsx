import { Link } from "@tanstack/react-router";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="flex items-center justify-between py-6">
      <Link to="/" className="group flex items-center gap-3 text-xl font-semibold tracking-tight">
        <svg viewBox="0 0 32 32" className="size-9" aria-hidden="true">
          <rect width="32" height="32" rx="8" className="fill-frame" />
          <rect x="6" y="8" width="14" height="6" rx="1.5" className="fill-white/85" />
          <rect
            x="12"
            y="18"
            width="14"
            height="6"
            rx="1.5"
            className="fill-wood transition-[translate] duration-500 ease-glide group-hover:-translate-x-1.5"
          />
        </svg>
        CryptoBox
      </Link>
      <ThemeToggle />
    </header>
  );
}
