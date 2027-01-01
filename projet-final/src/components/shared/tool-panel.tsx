import type { ReactNode } from "react";
import { CopyButton } from "../ui/copy-button";

type ToolPanelProps = {
  title: string;
  description: string;
  heading?: "h1" | "h2";
  toolbar: ReactNode;
  children: ReactNode;
};

type OutputPaneProps = {
  title: string;
  heading?: "h2" | "h3";
  copyText?: string;
  children: ReactNode;
};

export function ToolPanel({
  title,
  description,
  heading: Heading = "h1",
  toolbar,
  children,
}: ToolPanelProps) {
  return (
    <section>
      <Heading className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</Heading>
      <p className="mt-3 max-w-[65ch] text-pretty text-muted">{description}</p>
      <div className="mt-8 overflow-hidden rounded-2xl border border-ink">
        <div className="flex flex-wrap items-center gap-3 border-b border-ink p-4 sm:px-8">
          {toolbar}
        </div>
        <div className="grid lg:grid-cols-2">{children}</div>
      </div>
    </section>
  );
}

export function InputPane({ children }: { children: ReactNode }) {
  return <div className="min-w-0 space-y-6 p-6 sm:p-8">{children}</div>;
}

export function OutputPane({
  title,
  heading: Heading = "h2",
  copyText,
  children,
}: OutputPaneProps) {
  return (
    <div className="negative min-w-0 space-y-6 p-6 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <Heading className="font-medium">{title}</Heading>
        {copyText && <CopyButton text={copyText} />}
      </div>
      {children}
    </div>
  );
}
