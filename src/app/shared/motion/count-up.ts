import { AfterViewInit, Directive, ElementRef, Input, OnDestroy, inject } from '@angular/core';
import { CountUp } from 'countup.js';

/** Numero che conta fino al valore quando entra nello schermo. Uso: <span [appCountUp]="24"> */
@Directive({ selector: '[appCountUp]' })
export class CountUpDirective implements AfterViewInit, OnDestroy {

  @Input({ alias: 'appCountUp', required: true }) value = 0;
  @Input() countSuffix = '';

  private el = inject(ElementRef<HTMLElement>);
  private observer?: IntersectionObserver;

  ngAfterViewInit(): void {
    const node = this.el.nativeElement as HTMLElement;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') {
      node.textContent = `${this.value}${this.countSuffix}`;
      return;
    }
    node.textContent = '0';
    this.observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        new CountUp(node, this.value, { duration: 2.2, suffix: this.countSuffix }).start();
        this.observer?.disconnect();
      }
    }, { threshold: 0.4 });
    this.observer.observe(node);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
