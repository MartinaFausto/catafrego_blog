import { Component, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Ridge } from '../../shared/motion/ridge';
import { SceneBackdrop } from '../scene-backdrop/scene-backdrop';

/** Copertina delle pagine interne: scene neve/foglie, titolo animato e creste. */
@Component({
  selector: 'app-page-hero',
  imports: [TranslatePipe, Ridge, SceneBackdrop],
  templateUrl: './page-hero.html',
})
export class PageHero {
  @Input({ required: true }) eyebrow!: string;
  @Input({ required: true }) title!: string;
  @Input() subtitle?: string;
  @Input() ridgeColor = '#FBFAF7';

  words(text: string): string[] {
    return (text ?? '').split(/\s+/).filter(Boolean);
  }
}
