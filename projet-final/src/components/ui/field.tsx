import type { ComponentProps } from "react";

const controlClass =
  "mt-2 block w-full rounded-lg border border-line bg-paper px-4 py-3 font-mono text-base transition-colors hover:border-accent sm:text-sm";

export function TextField({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="block font-medium">
      {label}
      <input className={controlClass} autoComplete="off" spellCheck={false} {...props} />
    </label>
  );
}

export function TextArea({ label, ...props }: ComponentProps<"textarea"> & { label: string }) {
  return (
    <label className="block font-medium">
      {label}
      <textarea className={`${controlClass} min-h-32 resize-y`} spellCheck={false} {...props} />
    </label>
  );
}

export function FileField({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="block font-medium">
      {label}
      <input
        type="file"
        className={`${controlClass} cursor-pointer file:mr-4 file:cursor-pointer file:rounded-md file:bg-frame file:px-3 file:py-1 file:font-sans file:font-medium file:text-white`}
        {...props}
      />
    </label>
  );
}
