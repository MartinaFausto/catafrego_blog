import { Component, Input } from '@angular/core';

/** Profilo di creste montuose usato come separatore tra sezioni. */
@Component({
  selector: 'app-ridge',
  template: `
    <svg class="block w-full h-auto" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
      @if (layers > 1) {
        <path [attr.fill]="color" fill-opacity="0.35"
          d="M0 110 L120 70 L210 95 L330 40 L430 85 L520 60 L640 100 L760 30 L880 80 L990 55 L1100 95 L1210 45 L1330 85 L1440 60 L1440 160 L0 160 Z"/>
      }
      <path [attr.fill]="color"
        d="M0 130 L90 105 L180 125 L300 80 L400 118 L500 96 L610 128 L720 72 L830 115 L950 92 L1060 126 L1170 88 L1290 120 L1380 100 L1440 112 L1440 160 L0 160 Z"/>
    </svg>`,
  host: { class: 'block pointer-events-none' }
})
export class Ridge {
  @Input() color = '#FBFAF7';
  @Input() layers = 2;
}
