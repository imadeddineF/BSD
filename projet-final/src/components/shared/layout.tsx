import { Outlet } from "@tanstack/react-router";
import { Header } from "./header";

export function Layout() {
  return (
    <div className="overflow-x-clip">
      <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-5 sm:px-8">
        <Header />
        <main className="flex-1 pt-8 pb-24 sm:pt-16">
          <Outlet />
        </main>
        <footer className="border-t border-line py-8 text-sm text-muted">
          Imad Eddine Fillali · M2 Bioinformatique, USTHB
        </footer>
      </div>
    </div>
  );
}
