import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { ALPHABET } from "../../lib/text";

const LETTERS = [...ALPHABET];
const SLIDE = [...LETTERS, ...LETTERS];
const KEY_STEPS: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };

export const MAX_SHIFT = LETTERS.length - 1;

const cellClass = "flex w-(--cell) shrink-0 items-center justify-center";

type AlphabetRulerProps = {
  shift: number;
  onShiftChange: (shift: number) => void;
};

export function AlphabetRuler({ shift, onShiftChange }: AlphabetRulerProps) {
  const dragStart = useRef<{ x: number; shift: number } | null>(null);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = { x: event.clientX, shift };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragStart.current) return;
    const cellWidth = event.currentTarget.offsetWidth / SLIDE.length;
    const cells = Math.round((dragStart.current.x - event.clientX) / cellWidth);
    onShiftChange(dragStart.current.shift + cells);
  }

  function handlePointerEnd() {
    dragStart.current = null;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = KEY_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    onShiftChange(shift + step);
  }

  return (
    <div className="@container">
      <div className="relative font-mono text-[length:min(1.25rem,calc(var(--cell)*0.5))] select-none [--cell:calc(100cqw/var(--cells))] [--cells:13] sm:[--cells:26]">
        <div
          className="flex h-16 rounded-t-2xl bg-paper inset-ring inset-ring-ink"
          aria-hidden="true"
        >
          {LETTERS.map((letter, index) => (
            <span key={letter} className={`${cellClass} ${index > 12 ? "max-sm:hidden" : ""}`}>
              {letter}
            </span>
          ))}
        </div>

        <div
          role="slider"
          tabIndex={0}
          aria-label="Décalage"
          aria-valuemin={0}
          aria-valuemax={MAX_SHIFT}
          aria-valuenow={shift}
          aria-valuetext={`Décalage de ${shift}, A devient ${LETTERS[shift]}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onKeyDown={handleKeyDown}
          style={{ "--shift": shift } as CSSProperties}
          className="negative flex h-16 w-max -translate-x-[calc(var(--shift)*var(--cell))] animate-slide-in cursor-grab touch-pan-y font-semibold transition-[translate] duration-200 ease-glide active:cursor-grabbing"
        >
          {SLIDE.map((letter, index) => (
            <span
              key={index}
              className={`${cellClass} relative before:absolute before:top-0 before:h-2 before:w-px before:bg-muted`}
            >
              {letter}
            </span>
          ))}
        </div>

        {/* la différence rend la fenêtre noire sur le blanc et blanche sur le noir */}
        <div className="pointer-events-none absolute inset-y-1.5 left-1 w-[calc(var(--cell)-0.5rem)] rounded-md border-2 border-white mix-blend-difference" />
      </div>
    </div>
  );
}
