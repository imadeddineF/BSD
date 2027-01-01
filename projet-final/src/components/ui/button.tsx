import type { ComponentProps } from "react";

const variants = {
  primary: "bg-ink text-paper hover:bg-ink/80",
  outline: "border border-edge hover:border-ink hover:bg-surface",
  ghost: "text-muted hover:text-ink",
};

const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5",
  icon: "size-11",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function Button({ variant = "outline", size = "md", className = "", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg font-medium transition duration-200 active:scale-95 disabled:pointer-events-none disabled:opacity-40 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}
