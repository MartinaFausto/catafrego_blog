import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Ridge } from '../../shared/motion/ridge';
import { SceneBackdrop } from '../scene-backdrop/scene-backdrop';

@Component({
  selector: 'app-hero',
  imports: [TranslatePipe, RouterLink, Ridge, SceneBackdrop],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  /** Divide un testo tradotto in parole per animarle una alla volta. */
  words(text: string): string[] {
    return (text ?? '').split(/\s+/).filter(Boolean);
  }
}
