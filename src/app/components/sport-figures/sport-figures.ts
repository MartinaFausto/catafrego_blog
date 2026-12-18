import { Component, Input } from '@angular/core';

/** Sport che gli omini sanno fare. */
export type SportActivity =
  'ski' | 'hike' | 'climb' | 'roller' | 'bike' | 'hockey' | 'aid' | 'grad' | 'study' | 'run';

/**
 * Tutti gli omini animati, sovrapposti: si vede quello dell'attività scelta,
 * con un piccolo cambio a dissolvenza quando l'attività cambia.
 * Va messo dentro un contenitore posizionato (relative/absolute) e lo riempie.
 */
@Component({
  selector: 'app-sport-figures',
  templateUrl: './sport-figures.html',
  styleUrl: './sport-figures.scss',
  host: { '[attr.data-activity]': 'activity', 'aria-hidden': 'true' },
})
export class SportFigures {
  @Input() activity: SportActivity = 'hike';
}
