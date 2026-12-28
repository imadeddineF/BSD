import type { ReactNode } from "react";

type ToolPanelProps = {
  title: string;
  description: string;
  controls: ReactNode;
  children: ReactNode;
};

export function ToolPanel({ title, description, controls, children }: ToolPanelProps) {
  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-[65ch] text-pretty text-muted">{description}</p>
      <div className="mt-6 grid rounded-xl border border-line bg-surface lg:grid-cols-2">
        <div className="min-w-0 space-y-6 p-6 sm:p-8">{controls}</div>
        <div className="min-w-0 border-t border-line p-6 sm:p-8 lg:border-t-0 lg:border-l">
          {children}
        </div>
      </div>
    </>
  );
}
