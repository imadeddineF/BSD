import { useEffect, useState } from "react";
import { CheckIcon } from "../icons/check-icon";
import { CopyIcon } from "../icons/copy-icon";
import { Button } from "./button";

const LABELS = { idle: "Copier", copied: "Copié", failed: "Copie impossible" };
const RESET_DELAY = 2000;

export function CopyButton({ text }: { text: string }) {
  const [status, setStatus] = useState<keyof typeof LABELS>("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), RESET_DELAY);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  const StatusIcon = status === "copied" ? CheckIcon : CopyIcon;

  return (
    <Button variant="ghost" size="sm" className="-my-1.5 -mr-3" onClick={copy}>
      <StatusIcon className="size-5" />
      <span aria-live="polite">{LABELS[status]}</span>
    </Button>
  );
}
