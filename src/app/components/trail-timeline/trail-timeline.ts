import { Component, ElementRef, Input, NgZone, OnDestroy, OnInit, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { Reveal } from '../../shared/motion/reveal';
import { MONTHS } from '../../shared/const-translation';
import { SportActivity, SportFigures } from '../sport-figures/sport-figures';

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

const MONTH_ORDER = Object.keys(MONTHS);

/** Ordina le tappe per data d'inizio, dalla più vecchia alla più recente. */
export function byDateAscending(items: TrailItem[]): TrailItem[] {
  return [...items].sort((a, b) =>
    a.startYear - b.startYear || MONTH_ORDER.indexOf(a.startMonth) - MONTH_ORDER.indexOf(b.startMonth));
}

/** Cosa fa l'omino sul sentiero. */
export type TrailActivity = SportActivity;

/** Quanto si allarga la serpentina a destra e a sinistra (px). */
const SWING_DESKTOP = 18;
const SWING_MOBILE = 6;

/**
 * Rigidità della "molla" con cui l'omino insegue lo scroll (rad/s).
 * Movimento smorzato in modo critico: accelera e frena con dolcezza, senza
 * scatti a ogni giro di rotellina e senza oltrepassare il punto d'arrivo.
 * Più basso = più morbido (ma più in ritardo).
 */
const SPRING = 9;

let nextId = 0;

/**
 * Timeline a forma di sentiero: la traccia scende a serpentina tra una tappa e
 * l'altra e si colora, tratto per tratto, con il colore della tappa appena passata.
 * Un omino la percorre facendo lo sport della tappa che sta attraversando.
 */
@Component({
  selector: 'app-trail-timeline',
  imports: [NgClass, TranslatePipe, Reveal, SportFigures],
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
  private resizeObserver?: ResizeObserver;
  private clipId = `trail-clip-${nextId++}`;
  private reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Geometria del sentiero, misurata sulla pagina. */
  private stopsY: number[] = [];
  private swing = SWING_DESKTOP;
  private height = 0;

  /** Posizione dell'omino: quella mostrata insegue quella dello scroll. */
  private targetY = 0;
  private shownY = -1;
  private velocity = 0;
  private frame = 0;
  private lastTime = 0;

  private clipRect?: SVGRectElement;
  private walker?: HTMLElement;
  private stops: HTMLElement[] = [];
  private shown?: string;

  private onScroll = () => {
    this.measureTarget();
    this.animate();
  };

  ngOnInit(): void {
    this.zone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.onScroll, { passive: true });
      window.addEventListener('resize', this.onScroll, { passive: true });

      // Ridisegna il sentiero quando cambia l'altezza (font, immagini, lingua)
      setTimeout(() => {
        const trail = this.trail();
        if (trail && 'ResizeObserver' in window) {
          this.resizeObserver = new ResizeObserver(() => {
            this.layout();
            this.measureTarget();
            this.render(this.shownY < 0 ? this.targetY : this.shownY);
          });
          this.resizeObserver.observe(trail);
        }
        this.layout();
        this.measureTarget();
        this.shownY = this.targetY;
        this.render(this.shownY);
      }, 50);
    });
  }

  /** Attività dell'omino per una tappa, ricavata dalla sua icona. */
  activity(item?: TrailItem): TrailActivity {
    switch (item?.icon) {
      case 'ski':
        return 'ski';
      case 'climbing':
        return 'climb';
      case 'roller':
        return 'roller';
      case 'bike':
        return 'bike';
      case 'hockey':
        return 'hockey';
      case 'health':
        return 'aid';
      case 'graduation':
        return 'grad';
      case 'books':
        return 'study';
      case 'running':
        return 'run';
      default:
        return 'hike';
    }
  }

  /** Colore della tappa (lo stesso del suo segnavia), come variabile CSS. */
  colorVar(item?: TrailItem): string {
    return `var(--${item?.color ?? 'color-primary'})`;
  }

  private trail(): HTMLElement | null {
    return (this.el.nativeElement as HTMLElement).querySelector('.trail');
  }

  /** Spostamento orizzontale della serpentina a una certa altezza del sentiero. */
  private xAt(y: number): number {
    const ys = this.stopsY;
    if (ys.length < 2 || y <= ys[0] || y >= ys[ys.length - 1]) {
      return 0;
    }
    let i = 0;
    while (i < ys.length - 2 && y > ys[i + 1]) {
      i++;
    }
    const t = (y - ys[i]) / (ys[i + 1] - ys[i]);
    // Mezza onda tra due tappe, con il verso che si alterna: una vera serpentina
    // che passa esattamente sopra ogni segnavia.
    return this.swing * Math.sin(Math.PI * t) * (i % 2 === 0 ? 1 : -1);
  }

  private pathBetween(from: number, to: number, center: number): string {
    const step = 4;
    let d = `M${(center + this.xAt(from)).toFixed(1)},${from.toFixed(1)}`;
    for (let y = from + step; y < to; y += step) {
      d += ` L${(center + this.xAt(y)).toFixed(1)},${y.toFixed(1)}`;
    }
    return d + ` L${(center + this.xAt(to)).toFixed(1)},${to.toFixed(1)}`;
  }

  /** Misura le tappe e disegna il sentiero: tratteggio e tratti colorati. */
  private layout(): void {
    const host = this.el.nativeElement as HTMLElement;
    const trail = this.trail();
    const svg = host.querySelector<SVGSVGElement>('.trail-path');
    if (!trail || !svg) {
      return;
    }

    this.walker = host.querySelector<HTMLElement>('.trail-walker') ?? undefined;
    this.stops = [...host.querySelectorAll<HTMLElement>('.trail-stop')];

    const top = trail.getBoundingClientRect().top;
    this.stopsY = this.stops.map(stop => {
      const box = (stop.querySelector('.trail-marker') as HTMLElement).getBoundingClientRect();
      return box.top + box.height / 2 - top;
    });
    this.height = trail.offsetHeight;
    this.swing = matchMedia('(min-width: 768px)').matches ? SWING_DESKTOP : SWING_MOBILE;

    const width = this.swing * 2 + 12;
    const center = width / 2;
    svg.setAttribute('viewBox', `0 0 ${width} ${this.height}`);
    svg.setAttribute('width', `${width}`);
    svg.setAttribute('height', `${this.height}`);
    svg.style.marginLeft = `${-center}px`;

    // Tratti: prima della prima tappa, tra una tappa e l'altra, dopo l'ultima.
    // Ogni tratto ha il colore della tappa da cui parte.
    const bounds = [0, ...this.stopsY, this.height];
    const colors = this.stops.map(stop => stop.dataset['color'] ?? 'var(--color-primary)');
    let segments = '';
    for (let i = 0; i < bounds.length - 1; i++) {
      const color = colors[Math.max(0, Math.min(colors.length - 1, i - 1))];
      segments += `<path d="${this.pathBetween(bounds[i], bounds[i + 1], center)}" style="stroke: ${color}"/>`;
    }

    svg.innerHTML =
      `<defs><clipPath id="${this.clipId}"><rect x="-50" y="0" width="${width + 100}" height="0"/></clipPath></defs>` +
      `<path class="trail-dash-path" d="${this.pathBetween(0, this.height, center)}"/>` +
      `<g class="trail-fill-path" clip-path="url(#${this.clipId})">${segments}</g>`;
    this.clipRect = svg.querySelector('rect') as SVGRectElement;
  }

  /** Dove dovrebbe essere l'omino in base allo scroll. */
  private measureTarget(): void {
    const trail = this.trail();
    if (!trail || !this.height) {
      return;
    }
    const line = innerHeight * 0.6;
    const rect = trail.getBoundingClientRect();
    this.targetY = Math.min(this.height, Math.max(0, line - rect.top));
  }

  /** Fa inseguire all'omino la posizione dello scroll, un fotogramma alla volta. */
  private animate(): void {
    if (this.frame) {
      return;
    }
    if (this.reducedMotion || this.shownY < 0) {
      this.shownY = this.targetY;
      this.render(this.shownY);
      return;
    }
    this.lastTime = performance.now();
    const step = (now: number) => {
      // Passo in secondi, indipendente dai fotogrammi al secondo (60, 120, 144 Hz…)
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      const gap = this.targetY - this.shownY;
      // Molla smorzata in modo critico: a = ω²·distanza − 2ω·velocità
      this.velocity += (SPRING * SPRING * gap - 2 * SPRING * this.velocity) * dt;
      this.shownY += this.velocity * dt;
      if (Math.abs(gap) < 0.3 && Math.abs(this.velocity) < 4) {
        this.shownY = this.targetY;
        this.velocity = 0;
      }
      this.render(this.shownY);
      this.frame = this.shownY === this.targetY ? 0 : requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  /** Disegna omino, traccia percorsa e tappe raggiunte alla posizione data. */
  private render(y: number): void {
    this.clipRect?.setAttribute('height', y.toFixed(1));

    // Tappe raggiunte e sport dell'ultima: vanno di pari passo con l'omino
    let current = this.stops[0];
    this.stops.forEach((stop, i) => {
      const reached = this.stopsY[i] <= y + 1;
      stop.classList.toggle('is-reached', reached);
      if (reached) {
        current = stop;
      }
    });

    const walker = this.walker;
    if (!walker) {
      return;
    }
    walker.style.transform =
      `translate3d(calc(-50% + ${this.xAt(y).toFixed(2)}px), calc(-50% + ${y.toFixed(2)}px), 0)`;

    const activity = current?.dataset['activity'];
    if (activity && current !== undefined && activity + current.dataset['color'] !== this.shown) {
      this.shown = activity + current.dataset['color'];
      walker.querySelector('app-sport-figures')?.setAttribute('data-activity', activity);
      walker.style.setProperty('--sport', current.dataset['color'] ?? 'var(--color-primary)');
    }
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.resizeObserver?.disconnect();
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
  }
}
