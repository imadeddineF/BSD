import { useState, type ChangeEvent } from "react";
import {
  applyKey,
  crackKeys,
  encodeMessage,
  makeKeys,
  numbersToWord,
  parseNumbers,
  type Keys,
} from "../../lib/rsa";
import { Button } from "../ui/button";
import { ErrorMessage } from "../ui/error-message";
import { Facts } from "../ui/facts";
import { TextArea, TextField } from "../ui/field";
import { Segmented } from "../ui/segmented";
import { InputPane, OutputPane, ToolPanel } from "./tool-panel";

const MODES = {
  keys: "Créer des clés",
  encrypt: "Chiffrer",
  decrypt: "Déchiffrer",
  crack: "Casser",
};

const INITIAL_FIELDS = {
  p: "61",
  q: "53",
  e: "17",
  n: "3233",
  d: "2753",
  message: "Bonjour",
  numbers: applyKey(encodeMessage("Bonjour"), 17, 3233).join(" "),
};

type Mode = keyof typeof MODES;
type Fields = typeof INITIAL_FIELDS;
type NumberField = "p" | "q" | "e" | "n" | "d";
type Result = { keys?: Keys; numbers?: number[]; error?: string };

const NUMBER_FIELDS: Record<Mode, NumberField[]> = {
  keys: ["p", "q", "e"],
  encrypt: ["n", "e"],
  decrypt: ["n", "d"],
  crack: ["n", "e"],
};

function getResult(mode: Mode, fields: Fields): Result {
  function read(name: NumberField) {
    const value = fields[name].trim();
    if (!/^\d+$/.test(value)) throw new Error(`${name} doit être un nombre entier positif.`);
    return Number(value);
  }

  try {
    if (mode === "keys") return { keys: makeKeys(read("p"), read("q"), read("e")) };
    if (mode === "encrypt") {
      return { numbers: applyKey(encodeMessage(fields.message), read("e"), read("n")) };
    }
    const encrypted = parseNumbers(fields.numbers);
    if (mode === "decrypt") return { numbers: applyKey(encrypted, read("d"), read("n")) };
    const keys = crackKeys(read("n"), read("e"));
    return { keys, numbers: applyKey(encrypted, keys.d, keys.n) };
  } catch (error) {
    return { error: (error as Error).message };
  }
}

export function RsaTool() {
  const [mode, setMode] = useState<Mode>("keys");
  const [fields, setFields] = useState(INITIAL_FIELDS);
  const { keys, numbers, error } = getResult(mode, fields);

  function fieldProps(name: keyof Fields) {
    return {
      value: fields[name],
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setFields({ ...fields, [name]: event.target.value }),
    };
  }

  function encryptWith({ n, d }: Keys) {
    setFields({ ...fields, n: String(n), d: String(d) });
    setMode("encrypt");
  }

  function decryptResult(result: number[]) {
    setFields({ ...fields, numbers: result.join(" ") });
    setMode("decrypt");
  }

  return (
    <ToolPanel
      title="RSA jouet"
      description="La clé publique (n, e) chiffre, la clé privée (n, d) déchiffre. Une lettre devient un nombre, de A = 0 à Z = 25."
      toolbar={<Segmented label="Action" options={MODES} value={mode} onChange={setMode} />}
    >
      <InputPane>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {NUMBER_FIELDS[mode].map((name) => (
            <TextField key={name} label={name} inputMode="numeric" {...fieldProps(name)} />
          ))}
        </div>
        {mode === "encrypt" && (
          <TextArea label="Message (un mot ou des nombres)" {...fieldProps("message")} />
        )}
        {(mode === "decrypt" || mode === "crack") && (
          <TextArea label="Nombres chiffrés" inputMode="numeric" {...fieldProps("numbers")} />
        )}
      </InputPane>

      <OutputPane title="Résultat" copyText={numbers?.join(" ")}>
        <div className="space-y-6" aria-live="polite">
          {error && <ErrorMessage>{error}</ErrorMessage>}

          {keys && (
            <Facts
              items={[
                ["n = p × q", `${keys.p} × ${keys.q} = ${keys.n}`],
                ["φ = (p − 1)(q − 1)", keys.phi],
                ["d", keys.d],
                ["Clé publique (n, e)", `(${keys.n}, ${fields.e})`],
                ["Clé privée (n, d)", `(${keys.n}, ${keys.d})`],
              ]}
            />
          )}

          {numbers && (
            <div className="font-mono wrap-anywhere">
              {mode !== "encrypt" && (
                <p className="mb-2 text-3xl font-semibold">{numbersToWord(numbers)}</p>
              )}
              <p className={mode === "encrypt" ? "text-xl leading-relaxed" : "text-muted"}>
                {numbers.join(" ") || "—"}
              </p>
            </div>
          )}
        </div>

        {mode === "keys" && keys && (
          <Button variant="primary" onClick={() => encryptWith(keys)}>
            Chiffrer avec ces clés
          </Button>
        )}
        {mode === "encrypt" && numbers && numbers.length > 0 && (
          <Button variant="primary" onClick={() => decryptResult(numbers)}>
            Déchiffrer ce résultat
          </Button>
        )}
      </OutputPane>
    </ToolPanel>
  );
}
