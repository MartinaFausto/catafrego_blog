import { DOCUMENT } from '@angular/common';
import { Injectable, NgZone, inject } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { filter } from 'rxjs';

/** Ogni quanto ricontrollare se è uscita una nuova versione del sito. */
const CHECK_EVERY = 5 * 60 * 1000;

/**
 * Aggiorna da solo le schede rimaste aperte dopo un nuovo deploy.
 *
 * A ogni build Angular dà un nome nuovo al file principale (main-XXXX.js):
 * se quello del sito online è diverso da quello caricato nella scheda, è uscita
 * una nuova versione. Per non disturbare chi sta leggendo, la pagina si ricarica
 * al primo cambio di pagina oppure quando si torna sulla scheda.
 */
@Injectable({ providedIn: 'root' })
export class UpdateCheck {

  private document = inject(DOCUMENT);
  private router = inject(Router);
  private zone = inject(NgZone);

  private loadedMain = this.mainScript(this.document);
  private updateReady = false;

  init(): void {
    // In sviluppo il file non ha l'impronta: niente da confrontare.
    if (!this.loadedMain || !/main-[\w]+\.js/.test(this.loadedMain)) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      setInterval(() => this.check(), CHECK_EVERY);

      this.document.addEventListener('visibilitychange', async () => {
        if (this.document.visibilityState !== 'visible') {
          return;
        }
        await this.check();
        if (this.updateReady) {
          location.reload();
        }
      });
    });

    // Al cambio di pagina carica direttamente la nuova versione dell'indirizzo scelto.
    this.router.events
      .pipe(filter((e): e is NavigationStart => e instanceof NavigationStart))
      .subscribe(e => {
        if (this.updateReady) {
          location.assign(e.url);
        }
      });
  }

  private async check(): Promise<void> {
    if (this.updateReady) {
      return;
    }
    try {
      const res = await fetch(`/index.html?v=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) {
        return;
      }
      const html = await res.text();
      const online = this.mainScript(new DOMParser().parseFromString(html, 'text/html'));
      if (online && online !== this.loadedMain) {
        this.updateReady = true;
      }
    } catch {
      // Offline o rete instabile: si riprova al prossimo controllo.
    }
  }

  private mainScript(doc: Document): string | null {
    const script = doc.querySelector<HTMLScriptElement>('script[src*="main"]');
    return script ? script.getAttribute('src') : null;
  }
}
