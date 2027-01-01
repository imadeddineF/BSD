import { useState } from "react";
import { decrypt, encrypt, findKey, findKeyLength, type Attempt } from "../../lib/vigenere";
import { Button } from "../ui/button";
import { ErrorMessage } from "../ui/error-message";
import { TextArea, TextField } from "../ui/field";
import { Segmented } from "../ui/segmented";
import { InputPane, OutputPane, ToolPanel } from "./tool-panel";

const MODES = { encrypt: "Chiffrer", decrypt: "Déchiffrer", crack: "Trouver la clé" };

type Mode = keyof typeof MODES;
type Result = { output: string; key?: string; attempts?: Attempt[]; error?: string };

function crack(text: string, length: string): Result {
  if (length.trim()) {
    const key = findKey(text, Number(length));
    return { key, output: decrypt(text, key) };
  }
  const { best, attempts } = findKeyLength(text);
  return { key: best.key, attempts, output: decrypt(text, best.key) };
}

function getResult(mode: Mode, text: string, key: string, length: string): Result {
  try {
    if (mode === "crack") return crack(text, length);
    return { output: mode === "encrypt" ? encrypt(text, key) : decrypt(text, key) };
  } catch (error) {
    return { output: "", error: (error as Error).message };
  }
}

export function VigenereTool() {
  const [mode, setMode] = useState<Mode>("encrypt");
  const [text, setText] = useState("Attaque à l'aube, 14h");
  const [key, setKey] = useState("SOLEIL");
  const [length, setLength] = useState("");

  const result = getResult(mode, text, key, length);

  return (
    <ToolPanel
      title="Vigenère"
      description="Le texte passe en majuscules sans accents. Les espaces, les chiffres et la ponctuation ne changent pas, et la clé n'avance que sur les lettres."
      toolbar={<Segmented label="Action" options={MODES} value={mode} onChange={setMode} />}
    >
      <InputPane>
        <TextArea label="Texte" value={text} onChange={(event) => setText(event.target.value)} />
        {mode === "crack" ? (
          <div>
            <TextField
              label="Longueur de la clé"
              inputMode="numeric"
              placeholder="Inconnue"
              value={length}
              onChange={(event) => setLength(event.target.value)}
            />
            <p className="mt-2 text-sm text-muted">
              Laissez vide pour essayer de 2 à 10. Il faut un texte français assez long.
            </p>
          </div>
        ) : (
          <TextField label="Clé" value={key} onChange={(event) => setKey(event.target.value)} />
        )}
      </InputPane>

      <OutputPane title="Résultat" copyText={result.output}>
        {result.key && (
          <p className="text-muted">
            Clé la plus probable
            <strong className="mt-1 block font-mono text-3xl font-semibold break-all text-ink">
              {result.key}
            </strong>
          </p>
        )}

        <output className="block max-h-80 overflow-y-auto font-mono text-lg leading-relaxed wrap-anywhere whitespace-pre-wrap">
          {result.error ? <ErrorMessage>{result.error}</ErrorMessage> : result.output || "—"}
        </output>
        <Button disabled={!result.output} onClick={() => setText(result.output)}>
          Reprendre comme texte
        </Button>

        {result.attempts && (
          <table className="w-full text-left text-sm">
            <caption className="mb-3 text-left text-muted">
              Plus l'écart est petit, plus le texte ressemble à du français.
            </caption>
            <thead>
              <tr className="border-b border-edge">
                <th className="py-2 font-medium">Longueur</th>
                <th className="py-2 font-medium">Clé</th>
                <th className="py-2 text-right font-medium">Écart</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              {result.attempts.map((attempt) => (
                <tr
                  key={attempt.length}
                  className={`border-b border-line ${attempt.key === result.key ? "font-bold" : "text-muted"}`}
                >
                  <td className="py-2">{attempt.length}</td>
                  <td className="py-2">{attempt.key}</td>
                  <td className="py-2 text-right">{attempt.score.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </OutputPane>
    </ToolPanel>
  );
}
