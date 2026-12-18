import { Component, Input, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { Parallax } from '../../shared/motion/parallax';
import { Snowfall } from '../../shared/motion/snowfall';
import { SceneClock } from './scene-clock';

interface Scene {
  image: string;
  alt: string;
  label: string;
  position: string;
  particles: 'snow' | 'leaves';
}

/**
 * Sfondo condiviso da tutte le copertine: Gran Paradiso con la neve che cade,
 * poi i larici autunnali con le foglie, in dissolvenza continua.
 */
@Component({
  selector: 'app-scene-backdrop',
  imports: [NgClass, TranslatePipe, Parallax, Snowfall],
  templateUrl: './scene-backdrop.html',
  styleUrl: './scene-backdrop.scss',
  host: { class: 'absolute inset-0 block' }
})
export class SceneBackdrop {

  /** Classi della velatura scura sopra le foto. */
  @Input() overlay = 'bg-gradient-to-b from-[#0f1c2b]/70 via-[#0f1c2b]/35 to-[#0f1c2b]/80';
  /** Posizione verticale dei pulsanti neve/foglia. */
  @Input() controlsClass = 'bottom-8';
  @Input() parallax = 0.35;

  scenes: Scene[] = [
    { image: 'assets/imgs/granparadiso.webp', alt: 'HERO.IMG_ALT', label: 'HERO.SCENE_WINTER', position: '50% 60%', particles: 'snow' },
    { image: 'assets/imgs/contacts.webp', alt: 'HERO.IMG_ALT_AUTUMN', label: 'HERO.SCENE_AUTUMN', position: '50% 55%', particles: 'leaves' }
  ];

  private clock = inject(SceneClock);

  /** Scena attiva, uguale in tutte le pagine. */
  current = this.clock.current;

  show(index: number): void {
    this.clock.show(index);
  }
}
