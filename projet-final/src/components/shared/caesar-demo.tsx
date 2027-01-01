import { useState } from "react";
import { caesar } from "../../lib/classical";
import { ALPHABET } from "../../lib/text";
import { Button } from "../ui/button";
import { AlphabetRuler, MAX_SHIFT } from "./alphabet-ruler";

const wordClass = "mt-2 min-h-12 w-full font-mono text-2xl font-semibold sm:text-3xl";

export function CaesarDemo() {
  const [shift, setShift] = useState(3);
  const [word, setWord] = useState("BONJOUR");

  function moveTo(value: number) {
    setShift(Math.min(MAX_SHIFT, Math.max(0, value)));
  }

  return (
    <section aria-label="Réglette de Saint-Cyr">
      <AlphabetRuler shift={shift} onShiftChange={moveTo} />

      <div className="grid overflow-hidden rounded-b-2xl border border-t-0 border-ink sm:grid-cols-2">
        <label className="min-w-0 p-5 text-muted sm:p-6">
          Votre mot
          <input
            className={`${wordClass} border-b-2 border-edge text-ink uppercase outline-hidden focus:border-ink`}
            value={word}
            maxLength={16}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => setWord(event.target.value)}
          />
        </label>
        <div className="negative min-w-0 p-5 sm:p-6">
          <p className="text-muted">Chiffré</p>
          <output className={`${wordClass} flex items-center break-all`}>
            {caesar(word, shift) || "—"}
          </output>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-lg">
          Décalage de {shift} : A devient{" "}
          <strong className="font-semibold">{ALPHABET[shift]}</strong>
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            className="max-sm:order-last"
            onClick={() => moveTo(0)}
            disabled={shift === 0}
          >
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
