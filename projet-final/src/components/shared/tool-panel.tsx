import type { ReactNode } from "react";

type ToolPanelProps = {
  title: string;
  description: string;
  heading?: "h1" | "h2";
  controls: ReactNode;
  children?: ReactNode;
};

export function ToolPanel({
  title,
  description,
  heading: Heading = "h1",
  controls,
  children,
}: ToolPanelProps) {
  return (
    <section>
      <Heading className="text-4xl font-semibold tracking-tight">{title}</Heading>
      <p className="mt-2 max-w-[65ch] text-pretty text-muted">{description}</p>
      <div
        className={`mt-6 grid rounded-xl border border-line bg-surface ${children ? "lg:grid-cols-2" : ""}`}
      >
        <div className="min-w-0 space-y-6 p-6 sm:p-8">{controls}</div>
        {children && (
          <div className="min-w-0 border-t border-line p-6 sm:p-8 lg:border-t-0 lg:border-l">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
