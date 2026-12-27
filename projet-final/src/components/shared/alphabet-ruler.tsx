import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "../ui/button";

const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const SLIDE = [...LETTERS, ...LETTERS];
const MAX_SHIFT = LETTERS.length - 1;
const KEY_STEPS: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };

const cellClass = "flex w-(--cell) shrink-0 items-center justify-center";

export function AlphabetRuler() {
  const [shift, setShift] = useState(3);
  const dragStart = useRef<{ x: number; shift: number } | null>(null);

  function moveTo(value: number) {
    setShift(Math.min(MAX_SHIFT, Math.max(0, value)));
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = { x: event.clientX, shift };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragStart.current) return;
    const cellWidth = event.currentTarget.offsetWidth / SLIDE.length;
    const cells = Math.round((dragStart.current.x - event.clientX) / cellWidth);
    moveTo(dragStart.current.shift + cells);
  }

  function handlePointerEnd() {
    dragStart.current = null;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = KEY_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    moveTo(shift + step);
  }

  return (
    <section aria-label="Réglette de Saint-Cyr">
      <div className="@container">
        <div className="relative rounded-xl bg-frame pb-3 font-mono text-[length:min(1.125rem,calc(var(--cell)*0.5))] shadow-xl shadow-frame/20 select-none [--cell:calc(100cqw/var(--cells))] [--cells:13] sm:[--cells:26] dark:shadow-black/30">
          <div className="flex h-14 text-white/85" aria-hidden="true">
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
            className="flex h-14 w-max -translate-x-[calc(var(--shift)*var(--cell))] animate-slide-in cursor-grab touch-pan-y rounded-sm bg-wood font-semibold text-wood-ink transition-[translate] duration-200 ease-glide active:cursor-grabbing"
          >
            {SLIDE.map((letter, index) => (
              <span
                key={index}
                className={`${cellClass} relative before:absolute before:top-0 before:h-2 before:w-px before:bg-wood-ink/50`}
              >
                {letter}
              </span>
            ))}
          </div>

          <div className="pointer-events-none absolute inset-y-1.5 left-0 w-(--cell) rounded-lg border-2 border-white ring-1 ring-wood-ink/50" />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <output className="text-lg">
          Décalage de {shift} : A devient <strong className="font-semibold">{LETTERS[shift]}</strong>
        </output>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => moveTo(0)} disabled={shift === 0}>
            Remettre à zéro
          </Button>
          <Button
            size="icon"
            className="text-lg"
            onClick={() => moveTo(shift - 1)}
            disabled={shift === 0}
            aria-label="Diminuer le décalage"
          >
            −
          </Button>
          <Button
            size="icon"
            className="text-lg"
            onClick={() => moveTo(shift + 1)}
            disabled={shift === MAX_SHIFT}
            aria-label="Augmenter le décalage"
          >
            +
          </Button>
        </div>
      </div>
    </section>
  );
}
