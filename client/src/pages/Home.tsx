import { MotionConfig, motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Bot,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Fingerprint,
  Github,
  KeyRound,
  Lock,
  Menu,
  MessageSquareText,
  Network,
  Radio,
  RotateCcw,
  ScanLine,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { useEffect, useReducer, useRef, useState } from "react";

const APP_URL = "https://mateorey22.github.io/threnyx/";
const REPO_URL = "https://github.com/mateorey22/threnyx";
const markUrl = "https://files.manuscdn.com/user_upload_by_module/session_file/92875856/eIpWjvCzmTfyQygq.png";
const demoNfc = "https://github.com/mateorey22/threnyx-landing/releases/download/landing-media-v1/threnyx-demo-nfc.png";
const demoConstellation = "https://github.com/mateorey22/threnyx-landing/releases/download/landing-media-v1/threnyx-demo-constellation.png";
const demoHermes = "https://github.com/mateorey22/threnyx-landing/releases/download/landing-media-v1/threnyx-demo-hermes.png";

const revealShift = {
  hidden: { y: 12 },
  visible: { y: 0 },
};

export interface FictionalContact {
  id: string;
  name: string;
  handle: string;
  fingerprint: string;
  reply: string;
}

export interface DemoMessage {
  id: string;
  from: "me" | "peer";
  text: string;
  label: string;
}

export interface DemoState {
  step: 1 | 2 | 3;
  selectedPresetId: string;
  contact: FictionalContact | null;
  draft: string;
  messages: DemoMessage[];
  hidePreviews: boolean;
  announcement: string;
}

export type DemoAction =
  | { type: "SELECT_PRESET"; presetId: string }
  | { type: "GO_STEP"; step: 1 | 2 | 3 }
  | { type: "ADD_CONTACT" }
  | { type: "SET_DRAFT"; text: string }
  | { type: "SIMULATE_EXCHANGE"; text?: string }
  | { type: "TOGGLE_HIDE_PREVIEWS"; value?: boolean }
  | { type: "RESET" };

export const FICTIONAL_CONTACTS: readonly FictionalContact[] = [
  {
    id: "maya",
    name: "Maya",
    handle: "contact fictif",
    fingerprint: "7F9A 42B0 91C3 E81D",
    reply: "Bien reçu. Empreinte fictive confirmée de mon côté.",
  },
  {
    id: "sami",
    name: "Sami",
    handle: "contact fictif",
    fingerprint: "3B2D 88E1 04F7 91A4",
    reply: "Parfait, rendez-vous noté. Réponse simulée en mémoire.",
  },
] as const;

export const DEMO_PRESET_MESSAGES: readonly string[] = [
  "On se retrouve à 18h devant la gare ?",
  "Tu peux confirmer mon empreinte de sécurité ?",
] as const;

export const INITIAL_DEMO_STATE: DemoState = {
  step: 1,
  selectedPresetId: "maya",
  contact: null,
  draft: DEMO_PRESET_MESSAGES[0],
  messages: [],
  hidePreviews: false,
  announcement: "Démo prête en mémoire : ajoutez un contact fictif pour commencer.",
};

function findFictionalPreset(presetId: string): FictionalContact {
  return FICTIONAL_CONTACTS.find(item => item.id === presetId) ?? FICTIONAL_CONTACTS[0];
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case "SELECT_PRESET": {
      const preset = findFictionalPreset(action.presetId);
      return {
        ...state,
        selectedPresetId: preset.id,
        announcement: `Profil fictif sélectionné : ${preset.name}.`,
      };
    }
    case "GO_STEP": {
      const labels: Record<1 | 2 | 3, string> = {
        1: "Étape 1 : ajouter un contact fictif.",
        2: "Étape 2 : simuler un échange en mémoire.",
        3: "Étape 3 : masquer les aperçus sensibles.",
      };
      return {
        ...state,
        step: action.step,
        announcement: labels[action.step],
      };
    }
    case "ADD_CONTACT": {
      const preset = findFictionalPreset(state.selectedPresetId);
      return {
        ...state,
        contact: preset,
        step: 2,
        announcement: `${preset.name} ajoutée en mémoire uniquement (données fictives, sans réseau ni stockage).`,
      };
    }
    case "SET_DRAFT": {
      return {
        ...state,
        draft: action.text.slice(0, 120),
      };
    }
    case "SIMULATE_EXCHANGE": {
      const contact = state.contact ?? findFictionalPreset(state.selectedPresetId);
      const rawText = (action.text ?? state.draft).trim().slice(0, 120);
      if (!rawText) {
        return {
          ...state,
          announcement: "Saisissez ou choisissez un message fictif avant de simuler l’envoi.",
        };
      }
      const nextIndex = state.messages.length + 1;
      const nextMessages: DemoMessage[] = [
        ...state.messages.slice(-4),
        {
          id: `out-${nextIndex}`,
          from: "me",
          text: rawText,
          label: "Enveloppe NIP-17 simulée · en mémoire",
        },
        {
          id: `in-${nextIndex}`,
          from: "peer",
          text: contact.reply,
          label: `${contact.name} (fictif) · réponse locale simulée`,
        },
      ];
      return {
        ...state,
        contact,
        step: 2,
        draft: "",
        messages: nextMessages,
        announcement: `Échange fictif simulé avec ${contact.name} en mémoire uniquement.`,
      };
    }
    case "TOGGLE_HIDE_PREVIEWS": {
      const nextHide = typeof action.value === "boolean" ? action.value : !state.hidePreviews;
      return {
        ...state,
        step: 3,
        hidePreviews: nextHide,
        announcement: nextHide
          ? "Aperçus masqués : ni le nom du contact ni l’extrait n’apparaissent sur l’écran verrouillé."
          : "Aperçus visibles dans la simulation pour comparaison.",
      };
    }
    case "RESET": {
      return {
        ...INITIAL_DEMO_STATE,
        announcement: "Démo réinitialisée : toutes les données fictives en mémoire ont été effacées.",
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
  const contact = state.contact ?? findFictionalPreset(state.selectedPresetId);
  const lastMsg = state.messages[state.messages.length - 1];
  return {
    title: `${contact.name} (fictif)`,
    body: lastMsg ? lastMsg.text : DEMO_PRESET_MESSAGES[0],
    masked: false,
  };
}

export function getDemoListExcerpt(state: DemoState): string {
  if (state.hidePreviews) {
    return "Aperçu masqué · Contenu caché jusqu’à ouverture";
  }
  const lastMsg = state.messages[state.messages.length - 1];
  return lastMsg ? lastMsg.text : "Aucun échange simulé pour le moment";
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

function SectionMark({ index, label }: { index: string; label: string }) {
  return (
    <p className="section-mark">
      <span>{index}</span>
      {label}
    </p>
  );
}

function InteractiveDemo() {
  const [state, dispatch] = useReducer(demoReducer, INITIAL_DEMO_STATE);
  const selectedPreset = findFictionalPreset(state.selectedPresetId);
  const activeContact = state.contact ?? selectedPreset;
  const notificationPreview = getDemoNotificationPreview(state);
  const listExcerpt = getDemoListExcerpt(state);
  const isDirty =
    state.contact !== null ||
    state.messages.length > 0 ||
    state.hidePreviews ||
    state.step !== 1;

  return (
    <section className="demo-sandbox" id="demo" aria-labelledby="demo-heading">
      <div className="demo-sandbox-top">
        <div>
          <span className="demo-badge">DÉMO INTERACTIVE · 3 ÉTAPES</span>
          <h2 id="demo-heading">Tester le principe ici</h2>
        </div>
        {isDirty && (
          <button
            type="button"
            className="demo-reset"
            onClick={() => dispatch({ type: "RESET" })}
            aria-label="Réinitialiser la démonstration fictive"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Réinitialiser
          </button>
        )}
      </div>

      <p className="demo-disclaimer">
        Données fictives en mémoire uniquement · Aucun réseau · Aucun stockage local.
      </p>

      <ol className="demo-stepper" aria-label="Étapes de la démonstration interactive">
        <li>
          <button
            type="button"
            className={state.step === 1 ? "demo-step-btn is-active" : state.contact ? "demo-step-btn is-done" : "demo-step-btn"}
            aria-current={state.step === 1 ? "step" : undefined}
            onClick={() => dispatch({ type: "GO_STEP", step: 1 })}
          >
            <span>{state.contact ? <Check size={13} aria-hidden="true" /> : "1"}</span>
            Contact fictif
          </button>
        </li>
        <li>
          <button
            type="button"
            className={state.step === 2 ? "demo-step-btn is-active" : state.messages.length > 0 ? "demo-step-btn is-done" : "demo-step-btn"}
            aria-current={state.step === 2 ? "step" : undefined}
            onClick={() => dispatch({ type: "GO_STEP", step: 2 })}
          >
            <span>{state.messages.length > 0 ? <Check size={13} aria-hidden="true" /> : "2"}</span>
            Échange simulé
          </button>
        </li>
        <li>
          <button
            type="button"
            className={state.step === 3 ? "demo-step-btn is-active" : state.hidePreviews ? "demo-step-btn is-done" : "demo-step-btn"}
            aria-current={state.step === 3 ? "step" : undefined}
            onClick={() => dispatch({ type: "GO_STEP", step: 3 })}
          >
            <span>{state.hidePreviews ? <Check size={13} aria-hidden="true" /> : "3"}</span>
            Aperçus discrets
          </button>
        </li>
      </ol>

      <div className="demo-panel">
        {state.step === 1 && (
          <div className="demo-stage" aria-label="Étape 1 : ajouter un contact fictif">
            <p className="demo-stage-lead">
              Choisissez un profil fictif pour simuler un ajout de contact sans numéro ni carnet d’adresses.
            </p>
            <div className="demo-preset-grid" role="group" aria-label="Profils fictifs disponibles">
              {FICTIONAL_CONTACTS.map(preset => {
                const chosen = state.selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    className={chosen ? "demo-preset is-selected" : "demo-preset"}
                    aria-pressed={chosen}
                    onClick={() => dispatch({ type: "SELECT_PRESET", presetId: preset.id })}
                  >
                    <strong>{preset.name}</strong>
                    <span>{preset.handle}</span>
                    <code>{preset.fingerprint}</code>
                  </button>
                );
              })}
            </div>
            <div className="demo-stage-actions">
              <button
                type="button"
                className="demo-primary-btn"
                onClick={() => dispatch({ type: "ADD_CONTACT" })}
              >
                <UserPlus size={16} aria-hidden="true" />
                Ajouter {selectedPreset.name} (fictif)
              </button>
            </div>
            {state.contact && (
              <div className="demo-confirm">
                <Check size={15} aria-hidden="true" />
                <span>
                  <strong>{state.contact.name}</strong> ajoutée en mémoire · Empreinte fictive {state.contact.fingerprint}
                </span>
              </div>
            )}
          </div>
        )}

        {state.step === 2 && (
          <div className="demo-stage" aria-label="Étape 2 : simuler un échange">
            <div className="demo-chat-bar">
              <div>
                <strong>{activeContact.name} · fictif</strong>
                <span>{state.contact ? "Ajouté en mémoire" : "Profil fictif prêt à tester"}</span>
              </div>
              <span className="demo-pill">NIP-17 simulé</span>
            </div>

            <div className="demo-thread" role="log" aria-label="Conversation fictive en mémoire">
              {state.messages.length === 0 ? (
                <p className="demo-empty-thread">
                  Aucun message envoyé. Choisissez un exemple ou saisissez une phrase ci-dessous pour simuler un échange local.
                </p>
              ) : (
                state.messages.map(msg => (
                  <div
                    key={msg.id}
                    className={msg.from === "me" ? "demo-bubble is-out" : "demo-bubble is-in"}
                  >
                    <p>{msg.text}</p>
                    <small>{msg.label}</small>
                  </div>
                ))
              )}
            </div>

            <div className="demo-quick-chips" aria-label="Exemples de messages fictifs">
              {DEMO_PRESET_MESSAGES.map(sample => (
                <button
                  key={sample}
                  type="button"
                  className="demo-chip"
                  onClick={() => dispatch({ type: "SIMULATE_EXCHANGE", text: sample })}
                >
                  {sample}
                </button>
              ))}
            </div>

            <form
              className="demo-compose"
              onSubmit={event => {
                event.preventDefault();
                dispatch({ type: "SIMULATE_EXCHANGE" });
              }}
            >
              <label htmlFor="demo-draft" className="sr-only">
                Message fictif à simuler en mémoire
              </label>
              <input
                id="demo-draft"
                type="text"
                maxLength={120}
                value={state.draft}
                onChange={event => dispatch({ type: "SET_DRAFT", text: event.target.value })}
                placeholder="Écrire un message fictif (local uniquement)…"
              />
              <button type="submit" className="demo-send-btn">
                <Send size={15} aria-hidden="true" />
                Simuler
              </button>
            </form>

            {state.messages.length > 0 && (
              <div className="demo-stage-actions">
                <button
                  type="button"
                  className="demo-secondary-btn"
                  onClick={() => dispatch({ type: "GO_STEP", step: 3 })}
                >
                  Étape 3 : masquer les aperçus
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        {state.step === 3 && (
          <div className="demo-stage" aria-label="Étape 3 : masquer les aperçus">
            <div className="demo-toggle-row">
              <div>
                <strong>Mode discret des aperçus</strong>
                <p>Cache le nom du contact fictif et l’extrait du message sur l’écran verrouillé et la liste.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={state.hidePreviews}
                className={state.hidePreviews ? "demo-switch is-on" : "demo-switch"}
                onClick={() => dispatch({ type: "TOGGLE_HIDE_PREVIEWS" })}
              >
                {state.hidePreviews ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                {state.hidePreviews ? "Aperçus masqués" : "Masquer les aperçus"}
              </button>
            </div>

            <div className={notificationPreview.masked ? "demo-notif-card is-masked" : "demo-notif-card"}>
              <div className="demo-notif-meta">
                <Lock size={13} aria-hidden="true" />
                <span>
                  {notificationPreview.masked
                    ? "ÉCRAN VERROUILLÉ · MODE DISCRET THRENYX"
                    : "ÉCRAN VERROUILLÉ · APERÇU EXPOSÉ (COMPARAISON)"}
                </span>
              </div>
              <strong>{notificationPreview.title}</strong>
              <p>{notificationPreview.body}</p>
            </div>

            <div className="demo-list-preview">
              <span>Aperçu dans la liste</span>
              <strong>{state.hidePreviews ? "Canal chiffré · Aperçu masqué" : `${activeContact.name} (fictif)`}</strong>
              <p>{listExcerpt}</p>
            </div>

            <p className="demo-limit-note">
              Dans l’app réelle, les notifications sont opt-in ; sans serveur push central obligatoire, la réception PWA fermée reste soumise aux limites iOS et Android.
            </p>
          </div>
        )}
      </div>

      <p className="demo-live" role="status" aria-live="polite">
        {state.announcement}
      </p>

      <div className="demo-sandbox-foot">
        <span>Envie d’ouvrir un vrai coffre local ?</span>
        <a href={APP_URL} target="_blank" rel="noopener noreferrer">
          Ouvrir l’application Threnyx
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="landing-shell" id="top">
        <a href="#main-content" className="skip-link">
          Aller au contenu principal
        </a>

        <header ref={headerRef} className="landing-nav">
          <div className="layout-wide nav-inner">
            <a href="#top" className="brand-lockup" aria-label="Accueil Threnyx">
              <img src={markUrl} alt="" width={28} height={28} decoding="async" />
              <span>
                THRENYX <i aria-hidden="true">///</i>
              </span>
            </a>
            <nav
              id="primary-nav"
              className={menuOpen ? "nav-drawer is-open" : "nav-drawer"}
              aria-label="Navigation principale"
            >
              <a href="#demo" onClick={() => setMenuOpen(false)}>Démo</a>
              <a href="#demonstrations" onClick={() => setMenuOpen(false)}>Parcours</a>
              <a href="#controles" onClick={() => setMenuOpen(false)}>Contrôles</a>
              <a href="#ressources" onClick={() => setMenuOpen(false)}>Ressources</a>
              <a href="#questions" onClick={() => setMenuOpen(false)}>Questions</a>
              <a
                href={APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="nav-open"
                onClick={() => setMenuOpen(false)}
              >
                Ouvrir l’app <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </nav>
            <button
              ref={menuBtnRef}
              className="nav-menu"
              type="button"
              aria-controls="primary-nav"
              aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </header>

        <main id="main-content" tabIndex={-1}>
          <section className="hero-stage" aria-labelledby="hero-title">
            <div className="layout-wide hero-grid-split">
              <div className="hero-lead">
                <p className="live-caption">
                  <span aria-hidden="true" />
                  PWA PRIVÉE · NOSTR · SANS NUMÉRO
                </p>
                <h1 id="hero-title">
                  Votre ligne.<br />
                  <em>Vos règles.</em>
                </h1>
                <p className="hero-copy">
                  Threnyx est une messagerie installable construite autour d’une identité locale sur votre appareil. Échangez sans numéro de téléphone, vérifiez vos contacts et gardez les limites visibles.
                </p>
                <div className="hero-buttons">
                  <a
                    href={APP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="action action-copper"
                  >
                    Ouvrir Threnyx <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                  <a href="#demonstrations" className="action action-line">
                    Voir les parcours <ArrowDownRight size={17} aria-hidden="true" />
                  </a>
                </div>
                <ul className="hero-proof" aria-label="Principes vérifiables">
                  <li><Check size={14} aria-hidden="true" /><span>Identité locale</span></li>
                  <li><Check size={14} aria-hidden="true" /><span>Contact par choix</span></li>
                  <li><Check size={14} aria-hidden="true" /><span>Code source public</span></li>
                  <li><Check size={14} aria-hidden="true" /><span>Sans analytics tiers</span></li>
                </ul>
              </div>

              <InteractiveDemo />
            </div>
          </section>

          <section className="editorial-intro" id="demonstrations" aria-labelledby="demonstrations-title">
            <div className="layout-wide intro-heading">
              <SectionMark index="01" label="PARCOURS CONCRETS" />
              <div>
                <p className="kicker">OBSERVER AVANT D’ADOPTER</p>
                <h2 id="demonstrations-title">
                  La confidentialité devient plus claire<br />
                  <em>quand on peut la parcourir.</em>
                </h2>
                <p className="lead-copy">
                  Plutôt que des promesses abstraites, Threnyx montre chaque geste : ajouter un contact choisi, préparer une reprise entre appareils ou encadrer un agent séparé — avec les limites affichées.
                </p>
              </div>
            </div>

            <div className="demo-rail layout-wide">
              <motion.article
                className="demo-card"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.05 }}
                variants={revealShift}
                transition={{ duration: 0.35 }}
              >
                <div className="demo-media">
                  <img
                    src={demoNfc}
                    alt="Deux téléphones et une carte NFC illustrant un échange de contact"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="demo-number">01 / CONTACT</span>
                </div>
                <div className="demo-content">
                  <div className="demo-icon" aria-hidden="true"><ScanLine size={18} /></div>
                  <h3>Ajouter une personne, pas un répertoire entier.</h3>
                  <p>
                    Le contact se partage par QR, lien direct ou carte NFC NDEF. Entre deux téléphones, chacun doit ajouter l’autre : l’écran l’explique avant l’échange.
                  </p>
                  <a href={APP_URL} target="_blank" rel="noopener noreferrer">
                    Essayer le parcours contact <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </motion.article>

              <motion.article
                className="demo-card"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.05 }}
                variants={revealShift}
                transition={{ duration: 0.35, delay: 0.05 }}
              >
                <div className="demo-media">
                  <img
                    src={demoConstellation}
                    alt="Téléphone et fragments abstraits illustrant un snapshot Constellation chiffré"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="demo-number">02 / CONTINUITÉ</span>
                </div>
                <div className="demo-content">
                  <div className="demo-icon" aria-hidden="true"><KeyRound size={18} /></div>
                  <h3>Reprendre une identité avec prudence.</h3>
                  <p>
                    Constellation Vault publie manuellement un snapshot chiffré. Une clé NFC peut aider à retrouver ce snapshot ; elle ne contient ni messages ni identité en clair.
                  </p>
                  <a
                    href={`${REPO_URL}/blob/main/docs/crypto-protocol.md`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Lire les limites de reprise <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </motion.article>

              <motion.article
                className="demo-card"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.05 }}
                variants={revealShift}
                transition={{ duration: 0.35, delay: 0.1 }}
              >
                <div className="demo-media">
                  <img
                    src={demoHermes}
                    alt="Signal de bot abstrait séparé d’un téléphone par une porte de permissions"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="demo-number">03 / AGENT</span>
                </div>
                <div className="demo-content">
                  <div className="demo-icon" aria-hidden="true"><Bot size={18} /></div>
                  <h3>Brancher un agent par permission, jamais par défaut.</h3>
                  <p>
                    Un bot Hermes possède sa propre identité Nostr. Vous appairez un code signé, définissez les permissions et pouvez révoquer localement.
                  </p>
                  <a
                    href={`${REPO_URL}/blob/main/docs/hermes-connector-source.md`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Voir le connecteur public <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </motion.article>
            </div>
          </section>

          <section className="walkthrough" id="parcours" aria-labelledby="parcours-title">
            <div className="layout-wide walkthrough-head">
              <SectionMark index="02" label="PREMIÈRE CONVERSATION" />
              <div>
                <p className="kicker">QUATRE GESTES SIMPLES</p>
                <h2 id="parcours-title">Commencer sans étapes invisibles.</h2>
              </div>
            </div>
            <div className="layout-wide steps-grid">
              {[
                {
                  number: "01",
                  icon: Smartphone,
                  title: "Installer",
                  text: "Ouvrez Threnyx dans un navigateur compatible et installez la PWA si vous le souhaitez.",
                },
                {
                  number: "02",
                  icon: Fingerprint,
                  title: "Protéger",
                  text: "Créez une identité locale et choisissez la protection disponible sur votre appareil.",
                },
                {
                  number: "03",
                  icon: ScanLine,
                  title: "Échanger",
                  text: "Partagez vos cartes de contact. Pour un ajout mutuel, chaque personne confirme l’autre.",
                },
                {
                  number: "04",
                  icon: MessageSquareText,
                  title: "Parler",
                  text: "Les messages persistants récents utilisent NIP-17, NIP-44 v2 et NIP-59 ; l’app négocie une transition avec l’existant.",
                },
              ].map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.article
                    className="walk-step"
                    key={step.number}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.05 }}
                    variants={revealShift}
                    transition={{ duration: 0.32, delay: index * 0.04 }}
                  >
                    <div className="walk-step-top">
                      <span>{step.number}</span>
                      <Icon size={20} aria-hidden="true" />
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </motion.article>
                );
              })}
            </div>
            <div className="layout-wide walkthrough-foot">
              <Radio size={16} aria-hidden="true" />
              <p>
                Lorsque la connexion le permet, les appels essaient d’établir un chemin direct WebRTC. La qualité finale dépend du navigateur, du réseau et de la configuration ICE de chaque participant.
              </p>
            </div>
          </section>

          <section className="control-room" id="controles" aria-labelledby="controles-title">
            <div className="layout-wide control-room-grid">
              <div className="control-copy">
                <SectionMark index="03" label="CONTRÔLES LOCAUX" />
                <p className="kicker">SUR VOTRE APPAREIL</p>
                <h2 id="controles-title">
                  Ce que vous pouvez<br />
                  <em>choisir de faire.</em>
                </h2>
                <p>
                  La sécurité ne se résume pas à un slogan. Threnyx propose des contrôles locaux pour vérifier, limiter ou effacer — avec leur périmètre exact affiché.
                </p>
                <a
                  className="text-link"
                  href={`${REPO_URL}/blob/main/SECURITY.md`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Consulter la documentation de sécurité <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
              <div className="control-list">
                {[
                  {
                    icon: ShieldCheck,
                    title: "Empreinte vérifiable",
                    text: "Un badge local indique une comparaison réalisée par un autre canal et disparaît si la clé du contact change.",
                  },
                  {
                    icon: Bell,
                    title: "Notifications discrètes et limites claires",
                    text: "Optionnelles, sans nom de contact ni extrait de message sur l’écran verrouillé. Quand la PWA est fermée sur iOS ou Android, aucun serveur push central obligatoire n’est imposé : la réception en arrière-plan dépend donc du navigateur et du système.",
                  },
                  {
                    icon: Sparkles,
                    title: "Flamme d’effacement",
                    text: "Optionnelle et désactivée au départ, elle efface l’identité et les données de cet appareil — pas les événements déjà remis ailleurs.",
                  },
                  {
                    icon: Network,
                    title: "Constellation sous contrôle",
                    text: "La publication d’un snapshot est manuelle. Les contacts, groupes et préférences compatibles peuvent converger ; messages et médias ne sont pas promis dans cette fusion.",
                  },
                  {
                    icon: Bot,
                    title: "Agents sous permission",
                    text: "L’agent ne reçoit pas le coffre, la phrase secrète ou les conversations humaines. Un connecteur Relay persistant doit fonctionner séparément de GitHub Pages.",
                  },
                ].map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      className="control-row"
                      key={item.title}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, amount: 0.05 }}
                      variants={revealShift}
                      transition={{ duration: 0.3, delay: index * 0.04 }}
                    >
                      <Icon size={19} aria-hidden="true" />
                      <div>
                        <h3>{item.title}</h3>
                        <p>{item.text}</p>
                      </div>
                    </motion.div>
                  );
                })}
                <div className="control-scope">
                  <p><strong>Code de détresse</strong> : un code distinct peut déclencher l’effacement local depuis l’écran verrouillé ; seul son hash séparé est conservé.</p>
                  <p><strong>Vérification d’empreinte</strong> : comparez la clé par un autre canal avant de considérer un contact comme vérifié.</p>
                  <p><strong>Notifications PWA fermée</strong> : les alertes restent opt-in et génériques ; sur iOS et Android, la délivrance hors application ouverte ne peut pas être promise sans serveur push central.</p>
                  <p><strong>Appareils liés limités</strong> et <strong>Invitations de groupe</strong> : les formats sont présents, mais la portée liée et le quota concurrent restent en validation sur plusieurs appareils.</p>
                  <p>La flamme est <strong>désactivée par défaut</strong> et n’efface jamais des données déjà remises à un relais ou à un autre appareil.</p>
                  <p>Le <strong>pilote MLS/Marmot</strong> reste en qualification : la forward secrecy et la post-compromise security ne sont pas annoncées comme actives.</p>
                  <p>Pour Hermes, les appels WebRTC restent hors périmètre ; le bot reçoit uniquement ce qui a été appairé et autorisé.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="resource-library" id="ressources" aria-labelledby="ressources-title">
            <div className="layout-wide library-head">
              <SectionMark index="04" label="DOCUMENTATION" />
              <div>
                <p className="kicker">CODE ET SPÉCIFICATIONS</p>
                <h2 id="ressources-title">
                  Lire le protocole.<br />
                  <em>Vérifier le chemin.</em>
                </h2>
              </div>
            </div>
            <div className="layout-wide resource-grid">
              <a
                href={`${REPO_URL}/blob/main/docs/crypto-protocol.md`}
                target="_blank"
                rel="noopener noreferrer"
                className="resource-tile"
              >
                <span>01 / PROTOCOLE</span>
                <h3>Messages Nostr et limites de session</h3>
                <p>NIP-17, NIP-44 v2, NIP-59 et les garanties qui ne sont pas encore annoncées.</p>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a
                href={`${REPO_URL}/blob/main/docs/hermes-connector-source.md`}
                target="_blank"
                rel="noopener noreferrer"
                className="resource-tile"
              >
                <span>02 / HERMES</span>
                <h3>Connecter un agent sans le confondre avec un contact</h3>
                <p>Code source public, appairage, permissions et déploiement séparé du connecteur.</p>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a
                href={`${REPO_URL}/blob/main/docs/security-architecture-map.md`}
                target="_blank"
                rel="noopener noreferrer"
                className="resource-tile"
              >
                <span>03 / ARCHITECTURE</span>
                <h3>Voir les surfaces de sécurité</h3>
                <p>Une carte des clés, du coffre, des relais, de la PWA et des limites de chaque couche.</p>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="resource-tile resource-code"
              >
                <span>04 / CODE</span>
                <h3>Explorer le projet Threnyx</h3>
                <p>La PWA, les tests et la documentation technique sont publiés pour être inspectés.</p>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </div>
          </section>

          <section className="comparison-strip" aria-labelledby="comparaison-title">
            <div className="layout-wide comparison-grid">
              <div>
                <SectionMark index="05" label="EN RÉSUMÉ" />
                <h2 id="comparaison-title">
                  Commencer sans livrer<br />
                  son carnet d’adresses.
                </h2>
              </div>
              <div className="comparison-lines">
                <p><span>Identité</span><strong>Clé créée localement</strong></p>
                <p><span>Contact</span><strong>QR, lien ou NFC choisi</strong></p>
                <p><span>Installation</span><strong>Application web installable</strong></p>
                <p><span>Notifications</span><strong>Optionnelles, sans contenu sensible, limites iOS/Android affichées</strong></p>
                <p><span>Suivi / pistage</span><strong>Aucun analytics tiers ni script publicitaire</strong></p>
                <p><span>Limite claire</span><strong>Pas d’invisibilité totale promise</strong></p>
              </div>
            </div>
          </section>

          <section className="faq-area" id="questions" aria-labelledby="questions-title">
            <div className="layout-wide faq-head">
              <SectionMark index="06" label="QUESTIONS FRÉQUENTES" />
              <div>
                <p className="kicker">AVANT D’ESSAYER</p>
                <h2 id="questions-title">
                  Les réponses sans<br />
                  <em>la petite ligne cachée.</em>
                </h2>
              </div>
            </div>
            <div className="layout-wide faq-stack">
              {faqs.map((faq, index) => (
                <details key={faq.question} className="faq-line">
                  <summary>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <strong>{faq.question}</strong>
                    <ChevronDown size={19} aria-hidden="true" />
                  </summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="closing-signal" aria-labelledby="closing-title">
            <div className="layout-wide closing-inner">
              <p className="kicker">PRÊT À OUVRIR LA LIGNE ?</p>
              <h2 id="closing-title">
                Essayez l’application.<br />
                <em>Gardez les questions.</em>
              </h2>
              <p>
                La meilleure manière d’évaluer Threnyx reste d’ouvrir la PWA, de comparer l’empreinte d’un contact et de parcourir les limites documentées.
              </p>
              <div className="hero-buttons">
                <a
                  href={APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="action action-copper"
                >
                  Ouvrir Threnyx <ArrowUpRight size={17} aria-hidden="true" />
                </a>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="action action-line"
                >
                  Voir le code <Github size={17} aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>
        </main>

        <footer className="landing-footer">
          <div className="layout-wide footer-inner">
            <a href="#top" className="brand-lockup" aria-label="Retour en haut — Threnyx">
              <img src={markUrl} alt="" width={26} height={26} decoding="async" />
              <span>
                THRENYX <i aria-hidden="true">///</i>
              </span>
            </a>
            <p>MESSAGERIE PRIVÉE · PWA · NOSTR-MESH</p>
            <nav className="footer-links" aria-label="Liens utiles">
              <a href={APP_URL} target="_blank" rel="noopener noreferrer">
                Application <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a href={`${REPO_URL}/blob/main/SECURITY.md`} target="_blank" rel="noopener noreferrer">
                Sécurité <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a href={`${REPO_URL}/blob/main/docs/crypto-protocol.md`} target="_blank" rel="noopener noreferrer">
                Protocole <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                GitHub <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </nav>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
