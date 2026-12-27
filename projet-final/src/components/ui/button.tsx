import type { ComponentProps } from "react";

const variants = {
  outline: "border border-line bg-surface hover:border-accent hover:text-accent",
  ghost: "text-muted hover:text-ink",
};

const sizes = {
  md: "h-10 px-4",
  icon: "size-10",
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
