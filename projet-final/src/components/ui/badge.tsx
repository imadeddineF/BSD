import type { ReactNode } from "react";

const tones = {
  neutral: "border-line text-muted",
  highlight: "border-transparent bg-wood text-wood-ink",
};

type BadgeProps = {
  tone?: keyof typeof tones;
  children: ReactNode;
};

export function Badge({ tone = "neutral", children }: BadgeProps) {
  return (
    <span className={`rounded-md border px-2 py-0.5 text-sm font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}
