import type { ComponentProps } from "react";

export function Logo(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <rect width="32" height="32" rx="8" className="fill-ink" />
      <rect
        x="6.75"
        y="8.75"
        width="12.5"
        height="5.5"
        rx="1.5"
        strokeWidth="1.5"
        className="fill-none stroke-paper"
      />
      <rect
        x="12"
        y="18"
        width="14"
        height="7"
        rx="1.5"
        className="fill-paper transition-[translate] duration-500 ease-glide group-hover:-translate-x-1.5"
      />
    </svg>
  );
}
