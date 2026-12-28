import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home, {
  DEMO_PRESET_MESSAGES,
  FICTIONAL_CONTACTS,
  INITIAL_DEMO_STATE,
  demoReducer,
  getDemoListExcerpt,
  getDemoNotificationPreview,
} from "./Home";

const projectRoot = resolve(import.meta.dirname, "../../..");
const homeSource = readFileSync(resolve(projectRoot, "client/src/pages/Home.tsx"), "utf8");
const llmsSource = readFileSync(resolve(projectRoot, "client/public/llms.txt"), "utf8");
const indexSource = readFileSync(resolve(projectRoot, "client/index.html"), "utf8");

describe("contenu public de la migration Nostr", () => {
  it("présente NIP-17 et la convergence CRDT sans promesse de forward secrecy", () => {
    expect(homeSource).toContain("NIP-17, NIP-44 v2 et NIP-59");
    expect(homeSource).toContain("document CRDT Yjs");
    expect(homeSource).toContain("sans promesse de forward secrecy");
  });

  it("garde les limites opérationnelles dans la fiche pour assistants IA", () => {
    expect(llmsSource).toContain("Les nouveaux messages persistants suivent NIP-17");
    expect(llmsSource).toContain("La fusion CRDT publiée concerne seulement les contacts, groupes et préférences");
    expect(llmsSource).toContain("Ne pas présenter Threnyx comme garantissant");
  });

  it("aligne les données structurées avec les réponses affichées", () => {
    expect(indexSource).toContain("La carte NFC récupère-t-elle mon compte automatiquement ?");
    expect(indexSource).toContain("Que protège exactement le chiffrement actuel ?");
    expect(indexSource).toContain("NIP-17, NIP-44 v2 et NIP-59");
  });

  it("présente les contrôles de sécurité sans les survendre", () => {
    expect(homeSource).toContain("Flamme d’effacement");
    expect(homeSource).toContain("Code de détresse");
    expect(homeSource).toContain("Vérification d’empreinte");
    expect(homeSource).toContain("Appareils liés limités");
    expect(homeSource).toContain("Invitations de groupe");
    expect(homeSource).toContain("désactivée par défaut");
    expect(llmsSource).toContain("ne supprime pas ce qui a déjà été publié sur les relais");
    expect(llmsSource).toContain("révocation locale");
    expect(llmsSource).toContain("seul un hash séparé est conservé");
  });
});

describe("conversation de démo manipulable sur le premier écran", () => {
  it("rend une conversation de démo épurée et le lien direct vers l’app dès la première vue", () => {
    const rendered = renderToStaticMarkup(React.createElement(Home));
    expect(rendered).toContain("Démo en mémoire · sans réseau ni stockage");
    expect(rendered).toContain("Conversation de démonstration avec ");
    expect(rendered).toContain('class="conv-thread" role="log" aria-live="off" tabindex="0"');
    expect(rendered).toContain("Ajouter Maya");
    expect(rendered).toContain("On se retrouve à 18h ?");
    expect(rendered).toContain("Masquer les aperçus");
    expect(rendered).toContain("https://mateorey22.github.io/threnyx/");
    expect(rendered).toContain("icons/icon-192.png");
    expect(rendered).not.toContain("files.manuscdn.com");
    expect(rendered).not.toContain("THRENYX ///");
    expect(rendered).not.toContain("threnyx-demo-nfc.png");
    expect(rendered).not.toContain("<form");
  });

  it("enchaîne ajout de contact fictif, échange simulé, masquage des aperçus et réinitialisation en mémoire", () => {
    expect(INITIAL_DEMO_STATE.contact).toBeNull();
    expect(INITIAL_DEMO_STATE.messages).toHaveLength(1);
    expect(INITIAL_DEMO_STATE.hidePreviews).toBe(false);

    // Sélectionner Sami puis ajouter le contact fictif en mémoire
    let state = demoReducer(INITIAL_DEMO_STATE, { type: "SELECT_PRESET", presetId: FICTIONAL_CONTACTS[1].id });
    state = demoReducer(state, { type: "ADD_CONTACT" });
    expect(state.contact?.name).toBe("Sami");
    expect(state.announcement).toContain("Contact fictif Sami ajouté en mémoire");
    expect(INITIAL_DEMO_STATE.contact).toBeNull();

    // Simuler un échange en mémoire (rejet d’un message vide puis envoi réel)
    const emptyAttempt = demoReducer(state, { type: "SIMULATE_EXCHANGE", text: "   " });
    expect(emptyAttempt.messages).toHaveLength(1);

    const secretText = "Rendez-vous 18h code 9421";
    state = demoReducer(state, { type: "SIMULATE_EXCHANGE", text: secretText });
    expect(state.messages.some(m => m.from === "me" && m.text === secretText)).toBe(true);
    expect(state.messages[state.messages.length - 1].from).toBe("peer");
    expect(state.messages[state.messages.length - 1].text).toBe(FICTIONAL_CONTACTS[1].reply);

    // Avant masquage, l’aperçu de comparaison montre les données fictives
    const exposed = getDemoNotificationPreview(state);
    expect(exposed.masked).toBe(false);
    expect(exposed.title).toContain("Sami");
    expect(getDemoListExcerpt(state)).toBe(FICTIONAL_CONTACTS[1].reply);

    // Masquer les aperçus -> zéro fuite du nom fictif ni du message
    state = demoReducer(state, { type: "TOGGLE_HIDE_PREVIEWS", value: true });
    expect(state.hidePreviews).toBe(true);
    const masked = getDemoNotificationPreview(state);
    expect(masked.masked).toBe(true);
    expect(masked.title).toBe("Threnyx");
    expect(masked.body).toBe("Nouvelle activité chiffrée. Ouvrez Threnyx pour consulter.");
    expect(masked.title).not.toContain("Sami");
    expect(masked.body).not.toContain("Sami");
    expect(masked.body).not.toContain(secretText);
    expect(masked.body).not.toContain(FICTIONAL_CONTACTS[1].reply);
    expect(getDemoListExcerpt(state)).not.toContain(FICTIONAL_CONTACTS[1].reply);
    expect(getDemoListExcerpt(state)).toContain("Aperçu masqué");

    // Réinitialisation complète en mémoire
    const reset = demoReducer(state, { type: "RESET" });
    expect(reset.contact).toBeNull();
    expect(reset.messages).toHaveLength(1);
    expect(reset.hidePreviews).toBe(false);
    expect(DEMO_PRESET_MESSAGES.length).toBeGreaterThanOrEqual(2);
  });

  it("n’effectue aucun accès réseau ni stockage persistant dans Home.tsx", () => {
    expect(homeSource).not.toMatch(/\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b|\bfetch\s*\(|\bWebSocket\b/);
  });
});
