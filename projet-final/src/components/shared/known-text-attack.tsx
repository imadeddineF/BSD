import { useState } from "react";
import { decrypt, findKeyFromKnownText } from "../../lib/vigenere";
import { TextField } from "../ui/field";

export function KnownTextAttack({ message }: { message: string }) {
  const [knownText, setKnownText] = useState("le code est");
  const key = findKeyFromKnownText(message, knownText);

  return (
    <div className="space-y-4 border-t border-line pt-6">
      <div>
        <h3 className="font-medium">Lire le message sans la clé</h3>
        <p className="mt-1 text-sm text-muted">
          Si on connaît un morceau du message, on peut en déduire une clé plus courte que ce morceau.
        </p>
      </div>
      <TextField
        label="Morceau connu"
        value={knownText}
        onChange={(event) => setKnownText(event.target.value)}
      />
      <output className="block">
        {key ? (
          <>
            Clé probable : <strong className="font-mono text-accent">{key}</strong>
            <span className="mt-2 block font-mono wrap-anywhere">{decrypt(message, key)}</span>
          </>
        ) : (
          "Aucune clé ne correspond à ce morceau."
        )}
      </output>
    </div>
  );
}
