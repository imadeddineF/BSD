import { Link } from "@tanstack/react-router";
import { bricks } from "../../data/bricks";
import { Logo } from "../icons/logo";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-6">
      <Link to="/" className="group flex items-center gap-3 text-xl font-semibold tracking-tight">
        <Logo className="size-9" />
        CryptoBox
      </Link>
      <nav aria-label="Outils" className="max-md:order-last max-md:w-full md:ml-auto">
        <ul className="flex justify-between gap-x-2 max-sm:text-sm md:gap-x-7">
          {bricks.map(({ path, shortTitle }) => (
            <li key={path}>
              <Link
                to={path}
                className="block border-b-2 border-transparent py-2 font-medium whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current=page]:border-ink aria-[current=page]:text-ink"
              >
                {shortTitle}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <ThemeToggle />
    </header>
  );
}
