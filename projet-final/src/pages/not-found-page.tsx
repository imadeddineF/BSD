import { Link } from "@tanstack/react-router";

export function NotFoundPage() {
  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight">Cette page n'existe pas</h1>
      <Link to="/" className="mt-6 inline-block font-medium text-accent underline underline-offset-4">
        Retour à l'accueil
      </Link>
    </>
  );
}
