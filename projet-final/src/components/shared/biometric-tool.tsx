import { useEffect, useRef, useState } from "react";
import {
  fetchExampleFile,
  fingerprintExamples,
  type FingerprintExample,
} from "../../data/fingerprint-examples";
import { comparePrints } from "../../lib/compare-prints";
import { parseFileName, type Match } from "../../lib/fingerprint";
import { loadPicture, type Picture } from "../../lib/load-picture";
import { decrypt } from "../../lib/vigenere";
import { Button } from "../ui/button";
import { ErrorMessage } from "../ui/error-message";
import { FileField, RangeField, TextArea } from "../ui/field";
import { KnownTextAttack } from "./known-text-attack";
import { MatchView } from "./match-view";
import { PictureStrip } from "./picture-strip";
import { ScoreList } from "./score-list";
import { InputPane, OutputPane, ToolPanel } from "./tool-panel";

export function BiometricTool() {
  const [trace, setTrace] = useState<Picture | null>(null);
  const [prints, setPrints] = useState<Picture[]>([]);
  const [message, setMessage] = useState("");
  const [threshold, setThreshold] = useState(0.6);
  const [matches, setMatches] = useState<Record<number, Match>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [selectedId, setSelectedId] = useState<number>();
  const [error, setError] = useState("");
  const [exampleCount, setExampleCount] = useState(0);
  const stopWorkers = useRef<() => void>(undefined);

  useEffect(() => () => stopWorkers.current?.(), []);

  const suspects = prints
    .map((print, id) => ({ ...print, ...parseFileName(print.fileName), id, match: matches[id] }))
    .sort((a, b) => (b.match?.score ?? -1) - (a.match?.score ?? -1));
  const doneCount = Object.keys(matches).length;
  const isFinished = prints.length > 0 && doneCount === prints.length;
  const best = suspects[0];
  const culprit = isFinished && best.match && best.match.score > threshold ? best : null;
  const shown = suspects.find(({ id }) => id === selectedId) ?? best;

  function reset() {
    stopWorkers.current?.();
    setIsRunning(false);
    setMatches({});
    setSelectedId(undefined);
    setError("");
  }

  async function load(action: () => Promise<void>) {
    reset();
    try {
      await action();
    } catch (loadError) {
      setError((loadError as Error).message);
    }
  }

  function loadTrace(files: FileList | null) {
    setTrace(null);
    load(async () => {
      if (files?.length) setTrace(await loadPicture(files[0]));
    });
  }

  function loadPrints(files: FileList | null) {
    setPrints([]);
    load(async () => setPrints(await Promise.all([...(files ?? [])].map(loadPicture))));
  }

  function loadExample(example: FingerprintExample) {
    load(async () => {
      const names = [example.trace, ...example.suspects];
      const pictures = await Promise.all(
        names.map(async (name) => loadPicture(await fetchExampleFile(name))),
      );
      setTrace(pictures[0]);
      setPrints(pictures.slice(1));
      setMessage(example.message);
      // une nouvelle clé React vide les champs de fichiers
      setExampleCount((count) => count + 1);
    });
  }

  function compare() {
    if (!trace) return;
    reset();
    const tooSmall = prints.find(
      ({ image }) => image.width < trace.image.width / 2 || image.height < trace.image.height / 2,
    );
    if (tooSmall) return setError(`${tooSmall.fileName} est trop petite pour cette trace.`);

    setIsRunning(true);
    let remaining = prints.length;
    stopWorkers.current = comparePrints(
      trace.image,
      prints.map(({ image }) => image),
      {
        onMatch: (index, match) => {
          setMatches((current) => ({ ...current, [index]: match }));
          if (--remaining === 0) setIsRunning(false);
        },
        onError: () => {
          reset();
          setError("La comparaison a échoué. Rechargez la page et réessayez.");
        },
      },
    );
  }

  return (
    <ToolPanel
      title="Biométrie"
      description="On fait glisser le centre de la trace sur chaque empreinte, à plusieurs angles, et on garde le meilleur score de ressemblance. Les images restent dans votre navigateur."
      toolbar={
        <>
          <p className="font-medium">Essayer avec</p>
          {fingerprintExamples.map((example) => (
            <Button key={example.label} onClick={() => loadExample(example)}>
              {example.label}
            </Button>
          ))}
        </>
      }
    >
      <InputPane>
        <div>
          <FileField
            key={`trace-${exampleCount}`}
            label="Trace relevée"
            accept="image/*"
            onChange={(event) => loadTrace(event.target.files)}
          />
          {trace && <PictureStrip pictures={[trace]} />}
        </div>
        <div>
          <FileField
            key={`prints-${exampleCount}`}
            label="Empreintes des suspects"
            accept="image/*"
            multiple
            onChange={(event) => loadPrints(event.target.files)}
          />
          {prints.length > 0 && <PictureStrip pictures={prints} />}
          <p className="mt-2 text-sm text-muted">
            Même échelle que la trace, 800 pixels maximum. La clé est lue dans le nom du fichier,
            par exemple team47_HETRE.png.
          </p>
        </div>
        <TextArea
          label="Message chiffré avec Vigenère (facultatif)"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
        <RangeField
          label="Seuil d'acceptation"
          min="0.3"
          max="0.9"
          step="0.05"
          value={threshold.toFixed(2)}
          onChange={(event) => setThreshold(Number(event.target.value))}
        />
        <Button
          variant="primary"
          onClick={compare}
          disabled={!trace || prints.length === 0 || isRunning}
        >
          {isRunning ? "Comparaison en cours…" : "Comparer les empreintes"}
        </Button>
      </InputPane>

      <OutputPane title="Résultat">
        <div aria-live="polite">
          {error && <ErrorMessage>{error}</ErrorMessage>}
          {!error && !trace && prints.length === 0 && (
            <p className="text-muted">Choisissez une trace et des empreintes, ou un exemple.</p>
          )}
          {!error && !isFinished && (trace || prints.length > 0) && (
            <p className="text-muted">
              {isRunning
                ? `${doneCount} sur ${prints.length} comparées`
                : `${trace ? "Trace chargée" : "Trace manquante"}, ${prints.length} empreinte${prints.length > 1 ? "s" : ""} à comparer.`}
            </p>
          )}
          {isFinished && (
            <>
              <p className="text-4xl font-semibold tracking-tight">
                {culprit ? `C'est ${culprit.name}` : "Inconnu"}
              </p>
              <p className="mt-2 text-muted">
                {culprit
                  ? `Son score dépasse le seuil de ${threshold.toFixed(2)}.`
                  : `Aucun score ne dépasse ${threshold.toFixed(2)} : le doigt n'est pas dans la liste.`}
              </p>
            </>
          )}
        </div>

        {culprit && message.trim() && (
          <div>
            <h3 className="text-muted">
              {culprit.key ? `Message avec la clé ${culprit.key}` : "Message"}
            </h3>
            <p className="mt-2 font-mono text-lg leading-relaxed wrap-anywhere">
              {culprit.key
                ? decrypt(message, culprit.key)
                : "Le nom du fichier ne contient pas de clé."}
            </p>
          </div>
        )}

        {trace && shown?.match && (
          <MatchView traceUrl={trace.url} print={shown} match={shown.match} />
        )}

        {prints.length > 0 && (
          <ScoreList
            suspects={suspects}
            threshold={threshold}
            selectedId={shown?.match && shown.id}
            onSelect={setSelectedId}
          />
        )}

        {isFinished && !culprit && message.trim() && <KnownTextAttack message={message} />}
      </OutputPane>
    </ToolPanel>
  );
}
