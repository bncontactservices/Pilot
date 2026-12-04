import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-garamond/600-italic.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./index.css";
import i18n from "./i18n";

import jakarta800 from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff2?url";
import { type ReactNode, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from "react-router";
import { PageErreur } from "~/components/app/PageErreur";
import { LogoMark } from "~/components/brand/Logo";
import { Toaster } from "~/components/ui/toaster";
import { env } from "~/lib/env";
import { adresseSelonChoix, appliquerLangueInitiale, changerLangue, langueCourante } from "~/lib/langue";
import { pagePubliqueDe } from "~/lib/pages-publiques";
import { SCRIPT_FILE_ATTENTE, URL_SCRIPT_PLAUSIBLE } from "~/lib/analytics";
import type { Route } from "./+types/root";

// Page publique ouverte dans l'autre langue que celle choisie sur cet appareil : la même page dans la langue choisie, avant
// même l'hydratation (DECISIONS.md, section 47).
if (typeof window !== "undefined") {
  const adresse = adresseSelonChoix(window.location);
  if (adresse) window.location.replace(adresse);
}

export const links: Route.LinksFunction = () => [
  { rel: "preload", href: jakarta800, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "manifest", href: "/manifest.webmanifest" },
  { rel: "apple-touch-icon", href: "/icons/icon-192.png" },
];

export const meta: Route.MetaFunction = () => [
  { title: i18n.t("marque.titre_defaut") },
  { name: "description", content: i18n.t("marque.description") },
];

export function Layout({ children }: { children: ReactNode }) {
  // Abonné aux changements de langue : <html lang> et les balises <title>/<meta> (évaluées au rendu de <Meta />) suivent.
  useTranslation();
  const { pathname } = useLocation();
  // Pré-rendu : chaque page publique est produite dans la langue de son adresse, toute autre page en français. Côté
  // navigateur, i18n démarre déjà dans cette langue (~/i18n) ; les navigations suivantes passent par App.
  if (typeof window === "undefined") {
    const langue = pagePubliqueDe(pathname)?.langue ?? "fr";
    if (langueCourante() !== langue) void i18n.changeLanguage(langue);
  }
  return (
    <html lang={langueCourante()}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0B2545" />
        <Meta />
        <Links />
        {/* Mesure d'audience sans cookie : chargée seulement si un domaine Plausible est configuré. */}
        {env.plausibleDomain && (
          <>
            <script dangerouslySetInnerHTML={{ __html: SCRIPT_FILE_ATTENTE }} />
            <script defer data-domain={env.plausibleDomain} src={URL_SCRIPT_PLAUSIBLE} />
          </>
        )}
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const { pathname } = useLocation();
  // Repère pour les tests de bout en bout : l'application est hydratée, les boutons et formulaires sont actifs.
  useEffect(() => {
    document.documentElement.dataset.hydrate = "";
    // Hors des pages publiques, le HTML servi est en français : la langue choisie (ou celle du navigateur) s'applique une
    // fois React hydraté. Sur une page publique, la langue de l'adresse fait foi (sans effet ici).
    void appliquerLangueInitiale();
  }, []);
  // Navigation dans l'application vers une page publique d'une autre langue (lien resté vers l'autre version) : la page
  // suit son adresse.
  useEffect(() => {
    const publique = pagePubliqueDe(pathname);
    if (publique && publique.langue !== langueCourante()) void changerLangue(publique.langue, { memoriser: false });
  }, [pathname]);
  return (
    <>
      <Outlet />
      <Toaster />
    </>
  );
}

/** Affiché pendant le chargement initial des routes non pré-rendues. */
export function HydrateFallback() {
  return (
    <div className="grid min-h-dvh place-items-center" aria-busy>
      <LogoMark className="size-12 animate-pulse" />
    </div>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const introuvable = isRouteErrorResponse(error) && error.status === 404;
  if (import.meta.env.DEV && !introuvable) console.error(error);
  return <PageErreur introuvable={introuvable} />;
}
