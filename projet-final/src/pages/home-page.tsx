import { BrickBox } from "../components/shared/brick-box";
import { CaesarDemo } from "../components/shared/caesar-demo";

export function HomePage() {
  return (
    <div className="space-y-20 sm:space-y-28">
      <div className="space-y-12 sm:space-y-14">
        <div>
          <h1 className="text-5xl leading-none font-semibold tracking-tight text-balance sm:text-7xl lg:text-8xl">
            Quatre séances de crypto dans une seule boîte
          </h1>
          <p className="mt-6 max-w-[52ch] text-lg text-pretty text-muted">
            Vos textes, vos clés, vos fichiers : chaque outil est fait pour marcher au-delà des
            exemples du TP.
          </p>
        </div>
        <CaesarDemo />
      </div>
      <BrickBox />
    </div>
  );
}
