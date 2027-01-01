import { Link } from "@tanstack/react-router";

export function NotFoundPage() {
  return (
    <>
      <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">
        Cette page n'existe pas
      </h1>
      <Link to="/" className="mt-8 inline-block font-medium underline underline-offset-4">
        Retour à l'accueil
      </Link>
    </>
  );
}
