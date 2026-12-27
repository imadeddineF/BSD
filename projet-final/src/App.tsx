import { AlphabetRuler } from "./components/shared/alphabet-ruler";
import { BrickBox } from "./components/shared/brick-box";
import { Header } from "./components/shared/header";

function App() {
  return (
    <div className="min-h-dvh overflow-x-clip">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Header />
        <main className="space-y-20 pt-12 pb-24 sm:space-y-28 sm:pt-20">
          <div className="space-y-12 sm:space-y-16">
            <div>
              <h1 className="max-w-[24ch] text-5xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-7xl">
                Quatre séances de crypto dans une seule boîte
              </h1>
              <p className="mt-6 max-w-[52ch] text-lg text-pretty text-muted">
                Vos textes, vos clés, vos fichiers : chaque outil est fait pour
                marcher au-delà des exemples du TP.
              </p>
            </div>
            <AlphabetRuler />
          </div>
          <BrickBox />
        </main>
        <footer className="border-t border-line py-8 text-sm text-muted">
          Imad Eddine Fillali · M2 Bioinformatique, USTHB
        </footer>
      </div>
    </div>
  );
}

export default App;
