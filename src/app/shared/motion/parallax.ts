import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit, inject } from '@angular/core';

/**
 * Sposta l'elemento in verticale a una velocità diversa dallo scroll.
 * Uso: <img appParallax [speed]="0.3">  (0 = fermo, 1 = segue la pagina)
 */
@Directive({ selector: '[appParallax]' })
export class Parallax implements OnInit, OnDestroy {

  @Input() speed = 0.25;
  @Input() scale = 1.12;

  private el = inject(ElementRef<HTMLElement>);
  private zone = inject(NgZone);
  private frame = 0;
  private reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  private onScroll = () => {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.apply());
  };

  ngOnInit(): void {
    const node = this.el.nativeElement as HTMLElement;
    node.style.willChange = 'transform';
    if (this.reduced) {
      return;
    }
    this.zone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.onScroll, { passive: true });
      window.addEventListener('resize', this.onScroll, { passive: true });
    });
    this.apply();
  }

  private apply(): void {
    const node = this.el.nativeElement as HTMLElement;
    const parent = node.parentElement ?? node;
    const rect = parent.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) {
      return;
    }
    const offset = (rect.top + rect.height / 2 - innerHeight / 2) * -this.speed;
    node.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(${this.scale})`;
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
  }
}
