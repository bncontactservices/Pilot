// Récupération de mot de passe : le formulaire « nouveau mot de passe » n'est proposé qu'à l'onglet qui vient d'ouvrir un
// lien de récupération (événement PASSWORD_RECOVERY de Supabase). Une session ordinaire, laissée ouverte sur un poste
// partagé par exemple, ne peut donc pas changer le mot de passe sans connaître l'ancien (CWE-620, DECISIONS.md section 44).
// La marque vit dans sessionStorage : propre à l'onglet, elle survit à un rechargement et disparaît avec l'onglet.

const CLE = "pilot.recuperation";

export function marquerRecuperation(): void {
  try {
    window.sessionStorage.setItem(CLE, "1");
  } catch {
    // Stockage refusé (navigation privée stricte) : le formulaire ne s'affichera pas, il faudra un nouveau lien.
  }
}

export function recuperationEnCours(): boolean {
  try {
    return window.sessionStorage.getItem(CLE) === "1";
  } catch {
    return false;
  }
}

export function terminerRecuperation(): void {
  try {
    window.sessionStorage.removeItem(CLE);
  } catch {
    // Rien à retirer.
  }
}
