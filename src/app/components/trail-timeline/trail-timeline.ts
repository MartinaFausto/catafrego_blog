import { Component, ElementRef, Input, NgZone, OnDestroy, OnInit, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { Reveal } from '../../shared/motion/reveal';

export interface TrailItem {
  status: string;
  startMonth: string;
  startYear: number;
  endMonth?: string;
  endYear?: number;
  city?: string;
  nation?: string;
  icon: string;
  color: string;
  sites?: { name: string; url: string }[];
  details?: string[];
  seasons?: number;
}

/**
 * Timeline a forma di sentiero: la traccia si colora con lo scroll,
 * una bandierina la percorre e ogni tappa si illumina al suo passaggio.
 */
@Component({
  selector: 'app-trail-timeline',
  imports: [NgClass, TranslatePipe, Reveal],
  templateUrl: './trail-timeline.html',
  styleUrl: './trail-timeline.scss',
})
export class TrailTimeline implements OnInit, OnDestroy {

  @Input({ required: true }) items: TrailItem[] = [];
  @Input() theme: 'dark' | 'light' = 'dark';
  /** Testo opzionale nel cartello d'arrivo in fondo al sentiero. */
  @Input() finish?: string;

  private el = inject(ElementRef<HTMLElement>);
  private zone = inject(NgZone);
  private frame = 0;

  private onScroll = () => {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.update());
  };

  ngOnInit(): void {
    this.zone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.onScroll, { passive: true });
      window.addEventListener('resize', this.onScroll, { passive: true });
    });
    setTimeout(this.onScroll, 50);
  }

  private update(): void {
    const host = this.el.nativeElement as HTMLElement;
    const trail = host.querySelector('.trail') as HTMLElement | null;
    if (!trail) {
      return;
    }
    const line = innerHeight * 0.6;
    const rect = trail.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (line - rect.top) / rect.height));
    trail.style.setProperty('--p', progress.toFixed(4));

    // Accende le tappe già raggiunte dalla bandierina
    host.querySelectorAll<HTMLElement>('.trail-stop').forEach(stop => {
      const marker = stop.querySelector('.trail-marker') as HTMLElement;
      const box = marker.getBoundingClientRect();
      stop.classList.toggle('is-reached', box.top + box.height / 2 < line);
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
  }
}
