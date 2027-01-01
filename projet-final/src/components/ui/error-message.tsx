import { AlertIcon } from "../icons/alert-icon";

export function ErrorMessage({ children }: { children: string }) {
  return (
    <span className="flex gap-3 font-sans text-base font-medium">
      <AlertIcon className="shrink-0" />
      {children}
    </span>
  );
}
