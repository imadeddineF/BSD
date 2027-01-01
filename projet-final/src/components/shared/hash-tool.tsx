import { useState, type ChangeEvent } from "react";
import { findPassword, hashText, sha256 } from "../../lib/sha256";
import { Button } from "../ui/button";
import { CopyButton } from "../ui/copy-button";
import { ErrorMessage } from "../ui/error-message";
import { FileField, TextArea, TextField } from "../ui/field";
import { Segmented } from "../ui/segmented";
import { InputPane, OutputPane, ToolPanel } from "./tool-panel";

const MODES = { text: "Texte", files: "Fichiers", password: "Mot de passe" };
const MAX_FILE_SIZE = 100_000_000;

type Mode = keyof typeof MODES;
type HashedFile = { name: string; hash: string };

function TextHash() {
  const [text, setText] = useState("abc");
  const hash = hashText(text);

  return (
    <>
      <InputPane>
        <TextArea label="Texte" value={text} onChange={(event) => setText(event.target.value)} />
      </InputPane>
      <OutputPane title="Empreinte" heading="h3" copyText={hash}>
        <output className="block font-mono text-xl leading-relaxed break-all">{hash}</output>
      </OutputPane>
    </>
  );
}

function FileHash() {
  const [first, setFirst] = useState<HashedFile | null>(null);
  const [second, setSecond] = useState<HashedFile | null>(null);
  const [error, setError] = useState("");

  async function readFile(
    event: ChangeEvent<HTMLInputElement>,
    setFile: (file: HashedFile | null) => void,
  ) {
    const file = event.target.files?.[0];
    setFile(null);
    setError("");
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) return setError(`${file.name} dépasse 100 Mo.`);
    try {
      setFile({ name: file.name, hash: sha256(new Uint8Array(await file.arrayBuffer())) });
    } catch {
      setError(`Impossible de lire ${file.name}.`);
    }
  }

  const files = [first, second].filter((file) => file !== null);

  return (
    <>
      <InputPane>
        <FileField label="Fichier" onChange={(event) => readFile(event, setFirst)} />
        <FileField
          label="À comparer avec (facultatif)"
          onChange={(event) => readFile(event, setSecond)}
        />
      </InputPane>
      <OutputPane title="Empreinte" heading="h3">
        <div className="space-y-6" aria-live="polite">
          {error && <ErrorMessage>{error}</ErrorMessage>}
          {!error && files.length === 0 && (
            <p className="text-muted">Choisissez un fichier pour voir son empreinte.</p>
          )}
          {first && second && (
            <p className="text-2xl font-semibold tracking-tight">
              {first.hash === second.hash
                ? "Les deux fichiers sont identiques."
                : "Les deux fichiers sont différents."}
            </p>
          )}
          {files.map((file, index) => (
            <div key={index}>
              <div className="flex items-center justify-between gap-4">
                <h4 className="min-w-0 font-medium break-all">{file.name}</h4>
                <CopyButton text={file.hash} />
              </div>
              <p className="mt-1 font-mono break-all">{file.hash}</p>
            </div>
          ))}
        </div>
      </OutputPane>
    </>
  );
}

function PasswordSearch() {
  const [hash, setHash] = useState(() => hashText("CODE"));
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState("");

  async function search() {
    setResult("");
    try {
      const password = await findPassword(hash, setProgress);
      setResult(password ?? "Aucun mot de 4 lettres majuscules ne donne cette empreinte.");
    } catch (error) {
      setResult((error as Error).message);
    }
    setProgress("");
  }

  return (
    <>
      <InputPane>
        <div>
          <TextField
            label="Empreinte SHA-256"
            value={hash}
            disabled={Boolean(progress)}
            onChange={(event) => {
              setHash(event.target.value);
              setResult("");
            }}
          />
          <p className="mt-2 text-sm text-muted">
            On essaie tous les mots de AAAA à ZZZZ, soit 456 976 empreintes.
          </p>
        </div>
        <Button variant="primary" onClick={search} disabled={Boolean(progress)}>
          Chercher le mot de passe
        </Button>
      </InputPane>
      <OutputPane title="Mot de passe" heading="h3">
        <output className="block text-2xl font-semibold tracking-tight">
          {progress ? `Essai des mots en ${progress}…` : result || "—"}
        </output>
      </OutputPane>
    </>
  );
}

const PANELS = { text: TextHash, files: FileHash, password: PasswordSearch };

export function HashTool() {
  const [mode, setMode] = useState<Mode>("text");
  const Panel = PANELS[mode];

  return (
    <ToolPanel
      heading="h2"
      title="Empreintes SHA-256"
      description="Changer un seul caractère change toute l'empreinte. Les fichiers restent dans votre navigateur."
      toolbar={
        <Segmented label="Donnée à hacher" options={MODES} value={mode} onChange={setMode} />
      }
    >
      <Panel />
    </ToolPanel>
  );
}
