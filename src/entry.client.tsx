import { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";
import { chargerTraductions, langueDeDepart } from "~/i18n";
import { langueInitiale } from "~/lib/langue";
import { pagePubliqueDe } from "~/lib/pages-publiques";

// Entrée du navigateur : celle de React Router (@react-router/dev, config/defaults/entry.client.tsx), précédée du
// chargement des textes anglais quand la page s'ouvre en anglais (DECISIONS.md, section 48). Une page publique anglaise
// a été pré-rendue en anglais : l'hydratation doit trouver les mêmes textes, elle les attend donc. Ailleurs (application,
// connexion), la langue choisie s'applique après l'hydratation ; son téléchargement part dès maintenant, sans la retenir.
if (!pagePubliqueDe(window.location.pathname)) void chargerTraductions(langueInitiale()).catch(() => {});

chargerTraductions(langueDeDepart)
  // Textes introuvables (réseau coupé, nouvelle version déployée) : la page s'hydrate en français plutôt que pas du tout.
  .catch(() => {})
  .finally(() => {
    startTransition(() => {
      hydrateRoot(
        document,
        <StrictMode>
          <HydratedRouter />
        </StrictMode>,
      );
    });
  });
