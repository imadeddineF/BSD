import { useState, type ChangeEvent } from "react";
import { findPassword, hashText, sha256 } from "../../lib/sha256";
import { Button } from "../ui/button";
import { FileField, TextArea, TextField } from "../ui/field";
import { Segmented } from "../ui/segmented";
import { ToolPanel } from "./tool-panel";

const MODES = { text: "Texte", files: "Fichiers", password: "Mot de passe" };
const MAX_FILE_SIZE = 100_000_000;

type Mode = keyof typeof MODES;
type HashedFile = { name: string; hash: string };

function TextHash() {
  const [text, setText] = useState("abc");

  return (
    <>
      <TextArea label="Texte" value={text} onChange={(event) => setText(event.target.value)} />
      <div>
        <h3 className="font-medium">Empreinte</h3>
        <output className="mt-2 block font-mono text-lg leading-relaxed break-all text-accent">
          {hashText(text)}
        </output>
      </div>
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
      <div className="grid gap-6 md:grid-cols-2">
        <FileField label="Fichier" onChange={(event) => readFile(event, setFirst)} />
        <FileField
          label="À comparer avec (facultatif)"
          onChange={(event) => readFile(event, setSecond)}
        />
      </div>
      <div className="space-y-4" aria-live="polite">
        {error && <p>{error}</p>}
        {files.map((file, index) => (
          <div key={index}>
            <h3 className="font-medium break-all">{file.name}</h3>
            <p className="mt-1 font-mono break-all text-accent">{file.hash}</p>
          </div>
        ))}
        {first && second && (
          <p className="text-xl font-semibold">
            {first.hash === second.hash
              ? "Les deux fichiers sont identiques."
              : "Les deux fichiers sont différents."}
          </p>
        )}
      </div>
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
      <Button onClick={search} disabled={Boolean(progress)}>
        Chercher le mot de passe
      </Button>
      <output className="block min-h-9 text-xl font-semibold">
        {progress ? `Essai des mots en ${progress}…` : result}
      </output>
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
      controls={
        <>
          <Segmented label="Donnée à hacher" options={MODES} value={mode} onChange={setMode} />
          <Panel />
        </>
      }
    />
  );
}
