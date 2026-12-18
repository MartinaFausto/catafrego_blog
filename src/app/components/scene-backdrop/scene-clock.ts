import { Injectable, signal } from '@angular/core';

/** Durata di ogni scena prima della dissolvenza alla successiva. */
export const SCENE_DURATION = 7000;

/**
 * Orologio unico delle scene neve/foglie, condiviso da tutte le pagine:
 * cambiando pagina la scena continua da dove era, senza ripartire dalla prima.
 */
@Injectable({ providedIn: 'root' })
export class SceneClock {

  readonly current = signal(0);

  private count = 2;
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    this.start();
  }

  /** Mostra una scena scelta dall'utente e riparte il conteggio da lì. */
  show(index: number): void {
    this.current.set(index);
    this.start();
  }

  private start(): void {
    clearInterval(this.timer);
    this.timer = setInterval(() => this.current.update(i => (i + 1) % this.count), SCENE_DURATION);
  }
}
