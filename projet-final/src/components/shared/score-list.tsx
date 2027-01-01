import type { Match } from "../../lib/fingerprint";

export type Suspect = { id: number; name: string; key: string; url: string; match?: Match };

type ScoreListProps = {
  suspects: Suspect[];
  threshold: number;
  selectedId?: number;
  onSelect: (id: number) => void;
};

export function ScoreList({ suspects, threshold, selectedId, onSelect }: ScoreListProps) {
  return (
    <ul className="space-y-1">
      {suspects.map(({ id, name, match }) => (
        <li key={id}>
          <button
            type="button"
            disabled={!match}
            aria-pressed={id === selectedId}
            onClick={() => onSelect(id)}
            className="block w-full cursor-pointer rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface disabled:cursor-default disabled:hover:bg-transparent aria-pressed:bg-surface"
          >
            <span className="flex justify-between gap-4">
              <span className="min-w-0 truncate font-medium">{name}</span>
              <span className="font-mono">{match ? match.score.toFixed(3) : "…"}</span>
            </span>
            <span className="relative mt-2 block h-2 rounded-full bg-line">
              <span
                className={`block h-full rounded-full transition-[width] duration-500 ease-glide ${match && match.score > threshold ? "bg-ink" : "bg-edge"}`}
                style={{ width: `${Math.max(0, match?.score ?? 0) * 100}%` }}
              />
              <span
                className="absolute -inset-y-1 w-0.5 bg-ink ring-2 ring-paper"
                style={{ left: `${threshold * 100}%` }}
              />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
