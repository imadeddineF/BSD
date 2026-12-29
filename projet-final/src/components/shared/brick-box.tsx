import { Link } from "@tanstack/react-router";
import { bricks } from "../../data/bricks";

export function BrickBox() {
  return (
    <section aria-labelledby="bricks-title">
      <h2 id="bricks-title" className="text-2xl font-semibold tracking-tight">
        Dans la boîte
      </h2>
      <ul className="mt-6 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2">
        {bricks.map(({ session, title, description, path, icon: BrickIcon }) => (
          <li key={session} className="group relative flex gap-5 bg-surface p-6 sm:p-8">
            <BrickIcon className="size-10 shrink-0 text-accent" />
            <div>
              <h3 className="text-xl font-semibold tracking-tight">
                <Link to={path} className="after:absolute after:inset-0 group-hover:text-accent">
                  {title}
                </Link>
              </h3>
              <p className="mt-2 max-w-[42ch] text-pretty text-muted">{description}</p>
              <p className="mt-4 text-sm text-muted">Séance {session}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
