import { Link } from "@tanstack/react-router";
import { bricks } from "../../data/bricks";

export function BrickBox() {
  return (
    <section aria-labelledby="bricks-title">
      <h2 id="bricks-title" className="text-3xl font-semibold tracking-tight">
        Dans la boîte
      </h2>
      <ul className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-ink bg-ink md:grid-cols-2">
        {bricks.map(({ session, title, description, path, icon: BrickIcon }) => (
          <li
            key={session}
            className="group relative bg-paper p-6 focus-within:negative hover:negative sm:p-8"
          >
            <div className="flex items-start justify-between">
              <BrickIcon className="size-12" />
              <p className="text-sm text-muted">Séance {session}</p>
            </div>
            <h3 className="mt-10 text-2xl font-semibold tracking-tight">
              <Link to={path} className="outline-hidden after:absolute after:inset-0">
                {title}
              </Link>
            </h3>
            <p className="mt-2 max-w-[42ch] text-pretty text-muted">{description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
