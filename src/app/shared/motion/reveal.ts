import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit, inject } from '@angular/core';

/** Elementi ancora da mostrare, controllati da un solo ascoltatore di scroll condiviso. */
const pending = new Set<HTMLElement>();
let listening = false;
let frame = 0;

function check(): void {
  const limit = innerHeight * 0.9;
  for (const node of pending) {
    // Visibile appena la parte alta entra nello schermo, o se lo si è già superato con uno scroll veloce.
    if (node.getBoundingClientRect().top < limit) {
      node.classList.add('is-visible');
      pending.delete(node);
    }
  }
}

function schedule(): void {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(check);
}

/**
 * Fa comparire l'elemento quando entra nello schermo.
 * Uso: <div appReveal="up" [revealDelay]="120">  (up | left | right | scale | fade)
 */
@Directive({ selector: '[appReveal]' })
export class Reveal implements OnInit, OnDestroy {

  @Input('appReveal') variant: 'up' | 'left' | 'right' | 'scale' | 'fade' | '' = 'up';
  @Input() revealDelay = 0;

  private el = inject(ElementRef<HTMLElement>);
  private zone = inject(NgZone);

  ngOnInit(): void {
    const node = this.el.nativeElement as HTMLElement;
    node.classList.add('reveal', `reveal-${this.variant || 'up'}`);
    node.style.setProperty('--reveal-delay', `${this.revealDelay}ms`);
    pending.add(node);

    if (!listening) {
      listening = true;
      this.zone.runOutsideAngular(() => {
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule, { passive: true });
      });
    }
    // Primo controllo dopo il rendering, per ciò che è già nello schermo.
    setTimeout(schedule, 60);
  }

  ngOnDestroy(): void {
    pending.delete(this.el.nativeElement);
  }
}
