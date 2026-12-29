import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { filter, merge } from 'rxjs';
import { ROUTES } from '../app.routes';

const SITE_URL = 'https://catafrego-blog.vercel.app';

/** Chiave SEO.<PAGINA> per ogni percorso */
const PAGE_KEYS: Record<string, string> = {
  [ROUTES.HOME]: 'HOME',
  [ROUTES.WORK_EXPERIENCE]: 'WORK_EXPERIENCE',
  [ROUTES.SKILLS]: 'SKILLS',
  [ROUTES.CONTACTS]: 'CONTACTS',
  [ROUTES.GALLERY]: 'GALLERY',
  [ROUTES.DIARY]: 'HOME'
};

/**
 * Aggiorna titolo, descrizione, keywords, canonical e lingua del documento
 * a ogni cambio di pagina o di lingua, così ogni pagina è indicizzata
 * con testi propri nella lingua scelta.
 */
@Injectable({ providedIn: 'root' })
export class Seo {

  private router = inject(Router);
  private translate = inject(TranslateService);
  private title = inject(Title);
  private meta = inject(Meta);
  private document = inject(DOCUMENT);

  init(): void {
    merge(
      this.router.events.pipe(filter(event => event instanceof NavigationEnd)),
      this.translate.onLangChange
    ).subscribe(() => this.update());
  }

  private update(): void {
    const path = this.router.url.split(/[?#]/)[0].replace(/^\//, '');
    const page = PAGE_KEYS[path] ?? 'HOME';

    this.translate
      .get([`SEO.${page}.TITLE`, `SEO.${page}.DESCRIPTION`, 'SEO.KEYWORDS'])
      .subscribe(texts => {
        const title = texts[`SEO.${page}.TITLE`];
        const description = texts[`SEO.${page}.DESCRIPTION`];
        const url = `${SITE_URL}/${path}`;

        this.title.setTitle(title);
        this.meta.updateTag({ name: 'description', content: description });
        this.meta.updateTag({ name: 'keywords', content: texts['SEO.KEYWORDS'] });
        this.meta.updateTag({ property: 'og:title', content: title });
        this.meta.updateTag({ property: 'og:description', content: description });
        this.meta.updateTag({ property: 'og:url', content: url });
        this.meta.updateTag({ name: 'twitter:title', content: title });
        this.meta.updateTag({ name: 'twitter:description', content: description });

        this.document.documentElement.lang = this.translate.getCurrentLang() ?? 'it';
        this.document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
      });
  }
}
