import type { ComponentProps } from "react";

const controlClass =
  "mt-2 block w-full rounded-lg border border-edge bg-surface px-4 py-3 font-mono text-base transition-colors hover:border-ink aria-invalid:border-2 aria-invalid:border-ink sm:text-sm";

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
        className={`${controlClass} cursor-pointer border-dashed file:mr-4 file:cursor-pointer file:rounded-md file:bg-ink file:px-3 file:py-1 file:font-sans file:font-medium file:text-paper`}
        {...props}
      />
    </label>
  );
}

export function RangeField({ label, value, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="block font-medium">
      <span className="flex justify-between gap-4">
        {label}
        <span className="font-mono">{value}</span>
      </span>
      <input
        type="range"
        className="mt-3 block w-full cursor-pointer accent-ink"
        value={value}
        {...props}
      />
    </label>
  );
}
