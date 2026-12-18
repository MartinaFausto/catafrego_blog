import { AfterViewInit, Component, ElementRef, Input, NgZone, OnDestroy, ViewChild, inject } from '@angular/core';

interface Particle {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  phase: number;
  sway: number;
  angle: number;
  spin: number;
  opacity: number;
  color: string;
}

const LEAF_COLORS = ['#E8752A', '#D9541E', '#F2A541', '#C2461A', '#F08A3E'];

/**
 * Particelle che cadono su un canvas: neve (`mode="snow"`) o foglie autunnali (`mode="leaves"`).
 * Si ferma fuori schermo, quando `active` è falso e con "riduci movimento".
 */
@Component({
  selector: 'app-snowfall',
  template: `<canvas #canvas class="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true"></canvas>`,
  host: { class: 'absolute inset-0 pointer-events-none block' }
})
export class Snowfall implements AfterViewInit, OnDestroy {

  @Input() density = 70;
  @Input() mode: 'snow' | 'leaves' = 'snow';

  /** Se falso l'animazione è in pausa (es. quando la scena è nascosta). */
  @Input() set active(value: boolean) {
    this.isActive = value;
    if (value) {
      this.loop();
    }
  }

  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private zone = inject(NgZone);
  private particles: Particle[] = [];
  private frame = 0;
  private visible = true;
  private isActive = true;
  private ready = false;
  private observer?: IntersectionObserver;
  private ctx!: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;

  private resize = () => {
    const canvas = this.canvasRef.nativeElement;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = canvas.clientWidth;
    this.h = canvas.clientHeight;
    canvas.width = this.w * dpr;
    canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  ngAfterViewInit(): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const ctx = this.canvasRef.nativeElement.getContext('2d');
    if (!ctx) {
      return;
    }
    this.ctx = ctx;
    this.resize();
    const count = innerWidth < 640 ? Math.round(this.density * 0.5) : this.density;
    this.particles = Array.from({ length: count }, () => this.make(true));
    this.ready = true;

    this.zone.runOutsideAngular(() => {
      window.addEventListener('resize', this.resize, { passive: true });
      this.observer = new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        this.loop();
      });
      this.observer.observe(this.canvasRef.nativeElement);
    });
  }

  private make(anywhere = false): Particle {
    const leaves = this.mode === 'leaves';
    const size = leaves ? Math.random() * 10 + 10 : Math.random() * 2.2 + 0.6;
    return {
      x: Math.random() * this.w,
      y: anywhere ? Math.random() * this.h : -20,
      size,
      vy: leaves ? Math.random() * 0.8 + 0.7 : size * 0.35 + 0.25,
      vx: leaves ? Math.random() * 0.6 - 0.1 : Math.random() * 0.3 - 0.15,
      phase: Math.random() * Math.PI * 2,
      sway: leaves ? Math.random() * 1.4 + 0.6 : 0.3,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.06,
      opacity: leaves ? Math.random() * 0.3 + 0.7 : Math.random() * 0.5 + 0.35,
      color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)]
    };
  }

  private drawLeaf(p: Particle): void {
    const { ctx } = this;
    const s = p.size;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    // Leggero "ribaltamento" della foglia mentre cade
    ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(p.phase * 1.3))));
    ctx.globalAlpha = p.opacity;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.9, -s * 0.2, 0, s);
    ctx.quadraticCurveTo(-s * 0.9, -s * 0.2, 0, -s);
    ctx.fill();
    // Venatura centrale
    ctx.strokeStyle = 'rgba(90, 30, 5, 0.45)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.85);
    ctx.lineTo(0, s * 1.15);
    ctx.stroke();
    ctx.restore();
  }

  private loop = () => {
    cancelAnimationFrame(this.frame);
    if (!this.ready || !this.visible || !this.isActive) {
      return;
    }
    const { ctx } = this;
    const leaves = this.mode === 'leaves';
    ctx.clearRect(0, 0, this.w, this.h);
    for (const p of this.particles) {
      p.phase += leaves ? 0.02 : 0.012;
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.phase) * p.sway;
      p.angle += p.spin + (leaves ? Math.sin(p.phase) * 0.01 : 0);
      if (p.y > this.h + 20 || p.x > this.w + 40) {
        Object.assign(p, this.make());
      }
      if (leaves) {
        this.drawLeaf(p);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${p.opacity})`;
        ctx.fill();
      }
    }
    this.frame = requestAnimationFrame(this.loop);
  };

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.observer?.disconnect();
    window.removeEventListener('resize', this.resize);
  }
}
