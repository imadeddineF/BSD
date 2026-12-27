import { Outlet } from "@tanstack/react-router";
import { Header } from "./header";

export function Layout() {
  return (
    <div className="min-h-dvh overflow-x-clip">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Header />
        <main className="pt-12 pb-24 sm:pt-20">
          <Outlet />
        </main>
        <footer className="border-t border-line py-8 text-sm text-muted">
          Imad Eddine Fillali · M2 Bioinformatique, USTHB
        </footer>
      </div>
    </div>
  );
}
