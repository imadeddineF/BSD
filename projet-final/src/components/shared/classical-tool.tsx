import { useState } from "react";
import {
  caesar,
  caesarBruteForce,
  generateSubstitutionKey,
  substitute,
  transpose,
  unsubstitute,
  untranspose,
} from "../../lib/classical";
import { Button } from "../ui/button";
import { ErrorMessage } from "../ui/error-message";
import { TextArea, TextField } from "../ui/field";
import { Segmented } from "../ui/segmented";
import { InputPane, OutputPane, ToolPanel } from "./tool-panel";

const CIPHERS = { caesar: "César", substitution: "Substitution", transposition: "Transposition" };
const MODES = { encrypt: "Chiffrer", decrypt: "Déchiffrer" };
const CAESAR_MODES = { ...MODES, bruteForce: "Force brute" };

type Cipher = keyof typeof CIPHERS;
type Mode = keyof typeof CAESAR_MODES;

const KEY_LABELS: Record<Cipher, string> = {
  caesar: "Décalage",
  substitution: "Alphabet de substitution",
  transposition: "Mot-clé",
};

function runCipher(cipher: Cipher, mode: Mode, text: string, key: string) {
  const encrypting = mode === "encrypt";
  if (cipher === "substitution") return encrypting ? substitute(text, key) : unsubstitute(text, key);
  if (cipher === "transposition") return encrypting ? transpose(text, key) : untranspose(text, key);
  if (!/^-?\d+$/.test(key.trim())) throw new Error("Le décalage doit être un nombre entier.");
  return caesar(text, encrypting ? Number(key) : -Number(key));
}

function getResult(cipher: Cipher, mode: Mode, text: string, key: string) {
  try {
    return { output: runCipher(cipher, mode, text, key), error: "" };
  } catch (error) {
    return { output: "", error: (error as Error).message };
  }
}

export function ClassicalTool() {
  const [cipher, setCipher] = useState<Cipher>("caesar");
  const [mode, setMode] = useState<Mode>("encrypt");
  const [text, setText] = useState("Rendez-vous à midi");
  const [keys, setKeys] = useState<Record<Cipher, string>>({
    caesar: "3",
    substitution: "QWERTYUIOPASDFGHJKLZXCVBNM",
    transposition: "PORTE",
  });

  const isBruteForce = mode === "bruteForce";
  const { output, error } = isBruteForce
    ? { output: "", error: "" }
    : getResult(cipher, mode, text, keys[cipher]);

  function changeCipher(next: Cipher) {
    setCipher(next);
    if (next !== "caesar" && isBruteForce) setMode("decrypt");
  }

  function setKey(value: string) {
    setKeys({ ...keys, [cipher]: value });
  }

  return (
    <ToolPanel
      title="Chiffrements classiques"
      description="Le texte passe en majuscules, sans accents, espaces ni ponctuation."
      toolbar={
        <>
          <Segmented label="Chiffrement" options={CIPHERS} value={cipher} onChange={changeCipher} />
          <Segmented<Mode>
            label="Action"
            options={(cipher === "caesar" ? CAESAR_MODES : MODES) as Record<Mode, string>}
            value={mode}
            onChange={setMode}
          />
        </>
      }
    >
      <InputPane>
        <TextArea label="Texte" value={text} onChange={(event) => setText(event.target.value)} />
        {!isBruteForce && (
          <TextField
            label={KEY_LABELS[cipher]}
            value={keys[cipher]}
            onChange={(event) => setKey(event.target.value)}
            aria-invalid={Boolean(error)}
          />
        )}
        {cipher === "substitution" && (
          <Button onClick={() => setKey(generateSubstitutionKey())}>Générer une clé</Button>
        )}
      </InputPane>

      {isBruteForce ? (
        <OutputPane title="Les 25 décalages possibles">
          <ol className="max-h-96 overflow-y-auto font-mono text-sm" tabIndex={0}>
            {caesarBruteForce(text).map((attempt) => (
              <li key={attempt.shift} className="flex gap-4 border-b border-line py-2">
                <span className="w-6 shrink-0 text-right text-muted">{attempt.shift}</span>
                <span className="min-w-0 break-all">{attempt.text}</span>
              </li>
            ))}
          </ol>
        </OutputPane>
      ) : (
        <OutputPane title="Résultat" copyText={output}>
          <output className="block font-mono text-2xl leading-relaxed break-all">
            {error ? <ErrorMessage>{error}</ErrorMessage> : output || "—"}
          </output>
          <Button disabled={!output} onClick={() => setText(output)}>
            Reprendre comme texte
          </Button>
        </OutputPane>
      )}
    </ToolPanel>
  );
}
