import type { GrayImage, Match } from "../../lib/fingerprint";

type MatchViewProps = {
  traceUrl: string;
  print: { name: string; url: string; image: GrayImage };
  match: Match;
};

export function MatchView({ traceUrl, print, match }: MatchViewProps) {
  const { width, height } = print.image;

  return (
    <div className="grid grid-cols-2 items-start gap-4">
      <figure>
        <div className="aspect-square overflow-hidden rounded-lg border border-line">
          <img
            src={traceUrl}
            alt="Trace tournée à l'angle du meilleur score"
            className="size-full object-cover"
            style={{ rotate: `${-match.angle}deg` }}
          />
        </div>
        <figcaption className="mt-2 text-sm text-muted">Trace, angle de {match.angle}°</figcaption>
      </figure>
      <figure>
        <div className="relative overflow-hidden rounded-lg border border-line">
          <img src={print.url} alt={`Empreinte de ${print.name}`} className="block w-full" />
          <div
            className="absolute rounded-sm border-2 border-white shadow-[0_0_0_100vmax_rgb(0_0_0/0.6)]"
            style={{
              left: `${(match.x / width) * 100}%`,
              top: `${(match.y / height) * 100}%`,
              width: `${(match.size / width) * 100}%`,
              aspectRatio: "1",
            }}
          />
        </div>
        <figcaption className="mt-2 text-sm text-muted">
          {print.name}, zone la plus ressemblante
        </figcaption>
      </figure>
    </div>
  );
}
