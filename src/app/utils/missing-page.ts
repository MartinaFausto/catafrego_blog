import { NavigationError } from '@angular/router';

const LAST_RELOAD = 'missing-page-reload';

/**
 * Il file di una pagina non si trova più: succede a chi ha il sito aperto mentre
 * esce una nuova versione, perché i vecchi file spariscono. Si carica da capo
 * l'indirizzo scelto, che arriva così già aggiornato.
 */
export function reloadOnMissingPage(error: NavigationError): void {
  const message = String(error.error?.message ?? error.error);
  const missingFile = /dynamically imported module|importing a module script|module script failed/i.test(message);

  // Al massimo una volta ogni 10 secondi, per non ricaricare all'infinito.
  const last = Number(sessionStorage.getItem(LAST_RELOAD) ?? 0);
  if (missingFile && navigator.onLine && Date.now() - last > 10_000) {
    sessionStorage.setItem(LAST_RELOAD, `${Date.now()}`);
    location.assign(error.url);
  }
}
