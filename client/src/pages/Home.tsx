import { MotionConfig } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  RotateCcw,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { useReducer } from "react";

const APP_URL = "https://mateorey22.github.io/threnyx/";
const REPO_URL = "https://github.com/mateorey22/threnyx";
const BASE_URL = typeof import.meta !== "undefined" && import.meta.env?.BASE_URL ? import.meta.env.BASE_URL : "/";
const markUrl = `${BASE_URL}icons/icon-192.png`;

export interface FictionalContact {
  id: string;
  name: string;
  initial: string;
  fingerprint: string;
  openingMessage: string;
  reply: string;
}

export interface DemoMessage {
  id: string;
  from: "me" | "peer";
  text: string;
  meta: string;
}

export interface DemoState {
  selectedPresetId: string;
  contact: FictionalContact | null;
  messages: DemoMessage[];
  hidePreviews: boolean;
  announcement: string;
}

export type DemoAction =
  | { type: "SELECT_PRESET"; presetId: string }
  | { type: "ADD_CONTACT" }
  | { type: "SIMULATE_EXCHANGE"; text: string }
  | { type: "TOGGLE_HIDE_PREVIEWS"; value?: boolean }
  | { type: "RESET" };

export const FICTIONAL_CONTACTS: readonly FictionalContact[] = [
  {
    id: "maya",
    name: "Maya",
    initial: "M",
    fingerprint: "7f9a 42b0 91c3 e81d",
    openingMessage: "Prêt à tester une ligne locale sans numéro de téléphone ?",
    reply: "Bien reçu. Empreinte fictive confirmée de mon côté.",
  },
  {
    id: "sami",
    name: "Sami",
    initial: "S",
    fingerprint: "3b2d 88e1 04f7 91a4",
    openingMessage: "Tu préfères échanger par QR ou par carte NFC ?",
    reply: "Noté. Réponse simulée en mémoire uniquement.",
  },
] as const;

export const DEMO_PRESET_MESSAGES: readonly string[] = [
  "On se retrouve à 18h ?",
  "Empreinte vérifiée",
] as const;

function findFictionalPreset(presetId: string): FictionalContact {
  return FICTIONAL_CONTACTS.find(item => item.id === presetId) ?? FICTIONAL_CONTACTS[0];
}

function initialMessagesFor(preset: FictionalContact): DemoMessage[] {
  return [
    {
      id: `seed-${preset.id}`,
      from: "peer",
      text: preset.openingMessage,
      meta: `${preset.name} · message fictif`,
    },
  ];
}

export const INITIAL_DEMO_STATE: DemoState = {
  selectedPresetId: FICTIONAL_CONTACTS[0].id,
  contact: null,
  messages: initialMessagesFor(FICTIONAL_CONTACTS[0]),
  hidePreviews: false,
  announcement: "Démo interactive prête en mémoire : ajoutez un contact fictif, simulez une réponse ou masquez les aperçus.",
};

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case "SELECT_PRESET": {
      const preset = findFictionalPreset(action.presetId);
      return {
        ...state,
        selectedPresetId: preset.id,
        contact: state.contact ? preset : null,
        messages: initialMessagesFor(preset),
        announcement: `Profil fictif sélectionné : ${preset.name}.`,
      };
    }
    case "ADD_CONTACT": {
      const preset = findFictionalPreset(state.selectedPresetId);
      return {
        ...state,
        contact: preset,
        announcement: `Contact fictif ${preset.name} ajouté en mémoire (sans réseau ni stockage).`,
      };
    }
    case "SIMULATE_EXCHANGE": {
      const preset = state.contact ?? findFictionalPreset(state.selectedPresetId);
      const clean = String(action.text || "").trim().slice(0, 120);
      if (!clean) {
        return {
          ...state,
          announcement: "Choisissez un message fictif pour simuler un échange.",
        };
      }
      const seq = state.messages.length + 1;
      const nextMessages: DemoMessage[] = [
        ...state.messages.slice(-2),
        {
          id: `out-${seq}`,
          from: "me",
          text: clean,
          meta: "NIP-17 simulé · en mémoire",
        },
        {
          id: `in-${seq}`,
          from: "peer",
          text: preset.reply,
          meta: `${preset.name} · réponse locale simulée`,
        },
      ];
      return {
        ...state,
        contact: preset,
        messages: nextMessages,
        announcement: `Échange fictif simulé avec ${preset.name} en mémoire.`,
      };
    }
    case "TOGGLE_HIDE_PREVIEWS": {
      const nextHide = typeof action.value === "boolean" ? action.value : !state.hidePreviews;
      return {
        ...state,
        hidePreviews: nextHide,
        announcement: nextHide
          ? "Aperçus masqués : aucun nom ni extrait sur l’écran verrouillé."
          : "Aperçus visibles dans la démonstration pour comparaison.",
      };
    }
    case "RESET": {
      return {
        ...INITIAL_DEMO_STATE,
        announcement: "Démonstration réinitialisée en mémoire.",
      };
    }
    default:
      return state;
  }
}

export function getDemoNotificationPreview(state: DemoState): {
  title: string;
  body: string;
  masked: boolean;
} {
  if (state.hidePreviews) {
    return {
      title: "Threnyx",
      body: "Nouvelle activité chiffrée. Ouvrez Threnyx pour consulter.",
      masked: true,
    };
  }
  const preset = state.contact ?? findFictionalPreset(state.selectedPresetId);
  const lastMsg = state.messages[state.messages.length - 1];
  return {
    title: `${preset.name} (fictif)`,
    body: lastMsg ? lastMsg.text : preset.openingMessage,
    masked: false,
  };
}

export function getDemoListExcerpt(state: DemoState): string {
  if (state.hidePreviews) {
    return "Aperçu masqué · Contenu caché jusqu’à ouverture";
  }
  const lastMsg = state.messages[state.messages.length - 1];
  return lastMsg ? lastMsg.text : FICTIONAL_CONTACTS[0].openingMessage;
}

const faqs = [
  {
    question: "Threnyx demande-t-il un numéro de téléphone ?",
    answer: "Non. L’identité est créée localement sur votre appareil. Vous choisissez ensuite de partager un point de contact par QR, lien direct ou carte NFC compatible.",
  },
  {
    question: "Puis-je installer Threnyx comme une application ?",
    answer: "Oui. Threnyx est une PWA installable depuis un navigateur compatible (Chrome Android, Safari iOS via « Sur l’écran d’accueil », ou navigateur de bureau). Le navigateur et le système restent toutefois responsables des permissions, du stockage et du comportement en arrière-plan.",
  },
  {
    question: "Comment fonctionnent les notifications quand l’application est fermée ?",
    answer: "Les notifications sont optionnelles et n’affichent aucun contenu sensible (ni nom de contact ni extrait de message) sur l’écran verrouillé. Sans serveur push central obligatoire, la réception en arrière-plan lorsque la PWA est complètement fermée dépend des restrictions du navigateur et du système (notamment sur iOS et Android) et ne peut pas être garantie en continu.",
  },
  {
    question: "La carte NFC récupère-t-elle mon compte automatiquement ?",
    answer: "Non. Une clé NFC de reprise permet de retrouver un snapshot chiffré puis de créer une nouvelle protection locale. Un document CRDT Yjs peut fusionner localement les contacts, groupes et préférences compatibles ; il ne couvre pas les messages ni les médias. Un tag NDEF classique peut être copié : il doit être protégé comme une clé et non traité comme un facteur anti-clonage.",
  },
  {
    question: "Que protège exactement le chiffrement actuel ?",
    answer: "Les nouveaux messages persistants utilisent NIP-17, NIP-44 v2 et NIP-59. Threnyx communique sans promesse de forward secrecy ou de post-compromise security : le pilote de session correspondant est distinct et non activé dans les conversations.",
  },
  {
    question: "Comment fonctionne Hermes dans Threnyx ?",
    answer: "Vous appairez volontairement une identité Nostr de bot avec un code signé et limité dans le temps. Les commandes et choix sont transmis au connecteur séparé du bot. Les conversations humaines et les appels WebRTC ne sont pas envoyés à Hermes par ce parcours.",
  },
];

function InteractiveConversationDemo() {
  const [state, dispatch] = useReducer(demoReducer, INITIAL_DEMO_STATE);
  const preset = state.contact ?? findFictionalPreset(state.selectedPresetId);
  const notif = getDemoNotificationPreview(state);
  const excerpt = getDemoListExcerpt(state);
  const hasSent = state.messages.some(item => item.from === "me");
  const isDirty = state.contact !== null || hasSent || state.hidePreviews || state.selectedPresetId !== FICTIONAL_CONTACTS[0].id;

  return (
    <section className="conv-demo" id="demo" aria-labelledby="demo-title">
      <div className="conv-head">
        <div className="conv-peer">
          <span className="conv-avatar" aria-hidden="true">{preset.initial}</span>
          <div>
            <h2 id="demo-title">
              <span className="sr-only">Conversation de démonstration avec </span>
              {preset.name}
            </h2>
            <p className="conv-sub">
              {state.contact ? "Contact fictif ajouté en mémoire" : "Démo en mémoire · sans réseau ni stockage"}
            </p>
          </div>
        </div>
        <div className="conv-head-actions">
          <div className="conv-switcher" role="group" aria-label="Choisir un contact fictif">
            {FICTIONAL_CONTACTS.map(item => {
              const active = state.selectedPresetId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={active ? "conv-pill-btn is-selected" : "conv-pill-btn"}
                  aria-pressed={active}
                  onClick={() => dispatch({ type: "SELECT_PRESET", presetId: item.id })}
                >
                  {item.name}
                </button>
              );
            })}
          </div>
          {isDirty && (
            <button
              type="button"
              className="conv-icon-btn"
              onClick={() => dispatch({ type: "RESET" })}
              aria-label="Réinitialiser la conversation de démonstration"
              title="Réinitialiser"
            >
              <RotateCcw size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="conv-contact-bar">
        {state.contact ? (
          <div className="conv-verified-strip">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>
              Ajout mutuel simulé · empreinte <code>{state.contact.fingerprint}</code>
            </span>
          </div>
        ) : (
          <div className="conv-invite-strip">
            <span>
              Contact fictif proposé · <code>{preset.fingerprint}</code>
            </span>
            <button
              type="button"
              className="conv-inline-action"
              onClick={() => dispatch({ type: "ADD_CONTACT" })}
            >
              <UserPlus size={14} aria-hidden="true" />
              Ajouter {preset.name}
            </button>
          </div>
        )}
      </div>

      <div
        className="conv-thread"
        role="log"
        aria-live="off"
        tabIndex={0}
        aria-label="Conversation fictive manipulable en mémoire"
      >
        {state.messages.map(msg => (
          <div
            key={msg.id}
            className={msg.from === "me" ? "conv-bubble is-out" : "conv-bubble is-in"}
          >
            <p>{state.hidePreviews && msg.from === "peer" ? "Contenu masqué jusqu’à ouverture" : msg.text}</p>
            <small>{msg.meta}</small>
          </div>
        ))}
      </div>

      <div className="conv-reply-bar" aria-label="Simuler une réponse instantanée">
        {DEMO_PRESET_MESSAGES.map(sample => (
          <button
            key={sample}
            type="button"
            className="conv-reply-chip"
            onClick={() => dispatch({ type: "SIMULATE_EXCHANGE", text: sample })}
          >
            {sample}
          </button>
        ))}
      </div>

      <div className={notif.masked ? "conv-privacy-dock is-masked" : "conv-privacy-dock"}>
        <div className="conv-privacy-top">
          <div className="conv-privacy-label">
            <Lock size={13} aria-hidden="true" />
            <span>{notif.masked ? "Aperçu écran verrouillé · discret" : "Aperçu écran verrouillé · exposé"}</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.hidePreviews}
            className={state.hidePreviews ? "conv-switch is-on" : "conv-switch"}
            onClick={() => dispatch({ type: "TOGGLE_HIDE_PREVIEWS" })}
          >
            {state.hidePreviews ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
            {state.hidePreviews ? "Aperçus masqués" : "Masquer les aperçus"}
          </button>
        </div>
        <div className="conv-notif-preview">
          <strong>{notif.title}</strong>
          <p>{notif.body}</p>
        </div>
        <p className="conv-excerpt-line">
          <span>Liste :</span> {excerpt}
        </p>
      </div>

      <p className="conv-status" role="status" aria-live="polite">
        {state.announcement}
      </p>
    </section>
  );
}

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="site-shell" id="top">
        <a href="#main-content" className="skip-link">
          Aller au contenu principal
        </a>

        <header className="site-header">
          <div className="swiss-container header-inner">
            <a href="#top" className="brand" aria-label="Accueil Threnyx">
              <img src={markUrl} alt="" width={24} height={24} loading="eager" decoding="async" />
              <span>Threnyx</span>
            </a>
            <div className="header-actions">
              <a href="#questions" className="header-quiet-link">
                Questions
              </a>
              <a
                href={APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-cobalt btn-sm"
              >
                Ouvrir Threnyx
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1}>
          <section className="hero-band" aria-labelledby="hero-title">
            <div className="swiss-container hero-split">
              <div className="hero-text">
                <p className="eyebrow">Messagerie privée installable · Sans numéro</p>
                <h1 id="hero-title">
                  Votre ligne.
                  <br />
                  <span>Vos règles.</span>
                </h1>
                <p className="hero-lead">
                  Une identité créée localement sur votre appareil, des contacts ajoutés par choix et des garanties vérifiables sans livrer votre carnet d’adresses.
                </p>
                <div className="hero-cta">
                  <a
                    href={APP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-cobalt"
                  >
                    Ouvrir Threnyx
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                  <a href="#garanties" className="btn-ghost">
                    Garanties et limites
                  </a>
                </div>
                <ul className="hero-facts" aria-label="Points clés vérifiables">
                  <li>
                    <Check size={14} aria-hidden="true" />
                    Identité locale
                  </li>
                  <li>
                    <Check size={14} aria-hidden="true" />
                    Code source public
                  </li>
                  <li>
                    <Check size={14} aria-hidden="true" />
                    Sans analytics tiers
                  </li>
                </ul>
              </div>

              <InteractiveConversationDemo />
            </div>
          </section>

          <section className="swiss-section" id="fonctionnement" aria-labelledby="how-title">
            <div className="swiss-container">
              <div className="section-head">
                <p className="eyebrow">Fonctionnement</p>
                <h2 id="how-title">Trois principes concrets, sans promesse excessive.</h2>
              </div>
              <div className="pillars-grid">
                <article className="pillar-card">
                  <h3>Contact choisi et vérification</h3>
                  <p>
                    Créez votre coffre sur l’appareil, puis partagez un contact par QR, lien direct ou carte NFC NDEF. Chaque personne confirme l’autre et peut réaliser une <strong>Vérification d’empreinte</strong> par un autre canal.
                  </p>
                </article>
                <article className="pillar-card">
                  <h3>Messages Nostr et continuité</h3>
                  <p>
                    Les nouveaux messages persistants emploient <strong>NIP-17, NIP-44 v2 et NIP-59</strong>, sans promesse de forward secrecy. Constellation publie manuellement un snapshot chiffré ; un <strong>document CRDT Yjs</strong> fusionne localement les contacts, groupes et préférences compatibles, sans promettre les messages ni les médias.
                  </p>
                </article>
                <article className="pillar-card">
                  <h3>Agents sous permission</h3>
                  <p>
                    Vous pouvez appairer volontairement un bot Hermes avec un code signé temporaire. Un <strong>connecteur Relay persistant</strong> séparé de GitHub Pages reste requis ; les conversations humaines et les <strong>appels WebRTC restent hors périmètre</strong>.
                  </p>
                </article>
              </div>
            </div>
          </section>

          <section className="swiss-section swiss-section-tinted" id="garanties" aria-labelledby="scope-title">
            <div className="swiss-container scope-grid">
              <div className="scope-intro">
                <p className="eyebrow">Contrôles et limites</p>
                <h2 id="scope-title">Ce qui est actif aujourd’hui, et ce qui ne l’est pas.</h2>
                <p>
                  Chaque protection locale affiche clairement son périmètre avant utilisation. La documentation publique détaille le modèle de menace complet.
                </p>
                <a
                  href={`${REPO_URL}/blob/main/SECURITY.md`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-link"
                >
                  Lire SECURITY.md
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>

              <dl className="spec-list">
                <div className="spec-row">
                  <dt>Notifications discrètes</dt>
                  <dd>
                    Optionnelles et sans nom ni extrait sur l’écran verrouillé. Sans serveur push central obligatoire, la réception lorsque la PWA est fermée dépend des limites iOS et Android.
                  </dd>
                </div>
                <div className="spec-row">
                  <dt>Flamme d’effacement &amp; Code de détresse</dt>
                  <dd>
                    La flamme est <strong>désactivée par défaut</strong> ; le code de détresse conserve uniquement un hash séparé. Les deux effacent cet appareil, jamais les données déjà remises aux relais ou aux pairs.
                  </dd>
                </div>
                <div className="spec-row">
                  <dt>Appareils liés limités &amp; Invitations de groupe</dt>
                  <dd>
                    Les formats sont présents avec révocation locale ; la portée liée et le quota concurrent restent en validation multi-appareils.
                  </dd>
                </div>
                <div className="spec-row">
                  <dt>Session ratchetée</dt>
                  <dd>
                    Le <strong>pilote MLS/Marmot</strong> est évalué séparément : la <strong>forward secrecy et la post-compromise security ne sont pas annoncées comme actives</strong> dans les conversations.
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="swiss-section" id="questions" aria-labelledby="faq-title">
            <div className="swiss-container faq-grid">
              <div className="faq-intro">
                <p className="eyebrow">Questions fréquentes</p>
                <h2 id="faq-title">Réponses directes avant d’ouvrir l’app.</h2>
              </div>
              <div className="faq-list">
                {faqs.map(faq => (
                  <details key={faq.question} className="faq-item">
                    <summary>
                      <span>{faq.question}</span>
                      <ChevronDown size={18} aria-hidden="true" />
                    </summary>
                    <p>{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        </main>

        <footer className="site-footer" aria-label="Pied de page et liens techniques">
          <div className="swiss-container footer-inner">
            <div className="footer-brand">
              <a href="#top" className="brand" aria-label="Retour en haut — Threnyx">
                <img src={markUrl} alt="" width={20} height={20} loading="lazy" decoding="async" />
                <span>Threnyx</span>
              </a>
              <p>Messagerie privée installable · Nostr · sans suivi tiers</p>
            </div>
            <nav className="footer-nav" aria-label="Liens techniques">
              <a href={APP_URL} target="_blank" rel="noopener noreferrer">
                Application <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a href={`${REPO_URL}/blob/main/SECURITY.md`} target="_blank" rel="noopener noreferrer">
                Sécurité <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a href={`${REPO_URL}/blob/main/docs/crypto-protocol.md`} target="_blank" rel="noopener noreferrer">
                Protocole <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a href={`${REPO_URL}/blob/main/docs/security-architecture-map.md`} target="_blank" rel="noopener noreferrer">
                Architecture <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a href={`${REPO_URL}/blob/main/docs/hermes-connector-source.md`} target="_blank" rel="noopener noreferrer">
                Connecteur Hermes <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                Code source <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </nav>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
