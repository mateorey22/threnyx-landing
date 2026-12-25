import { ArrowUpRight, Home } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-[#0a0d0f] text-[#e9e4d8] px-6 py-12">
      <section
        aria-labelledby="not-found-title"
        className="w-full max-w-lg border border-[#e9e4d8]/20 bg-[#11181b] p-8 text-center"
      >
        <p className="kicker mb-3">ERREUR 404 · THRENYX</p>
        <h1
          id="not-found-title"
          className="text-3xl font-semibold tracking-tight mb-4"
        >
          Page introuvable.
        </h1>
        <p className="text-sm text-[#e9e4d8]/80 mb-8 leading-relaxed">
          Cette adresse ne correspond à aucune page de présentation Threnyx.
          Vous pouvez revenir à l’accueil ou ouvrir directement l’application.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={handleGoHome}
            className="action action-copper border-0"
          >
            <Home size={16} aria-hidden="true" />
            Retour à l’accueil
          </button>
          <a
            href="https://mateorey22.github.io/threnyx/"
            target="_blank"
            rel="noopener noreferrer"
            className="action action-line"
          >
            Ouvrir Threnyx
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>
    </main>
  );
}
