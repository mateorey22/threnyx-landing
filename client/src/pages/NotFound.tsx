import { ArrowUpRight, Home } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-[#f6f9fc] text-[#0e1a2b] px-6 py-12">
      <section
        aria-labelledby="not-found-title"
        className="w-full max-w-lg rounded-2xl border border-[#dce4ef] bg-white p-8 text-center shadow-sm"
      >
        <p className="eyebrow mb-2">Erreur 404 · Threnyx</p>
        <h1
          id="not-found-title"
          className="text-3xl font-semibold tracking-tight mb-3 text-[#0e1a2b]"
        >
          Page introuvable.
        </h1>
        <p className="text-sm text-[#465870] mb-7 leading-relaxed">
          Cette adresse ne correspond à aucune page de présentation Threnyx.
          Revenez à l’accueil ou ouvrez directement l’application.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => setLocation("/")}
            className="btn-cobalt"
          >
            <Home size={16} aria-hidden="true" />
            Retour à l’accueil
          </button>
          <a
            href="https://mateorey22.github.io/threnyx/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost"
          >
            Ouvrir Threnyx
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>
    </main>
  );
}
