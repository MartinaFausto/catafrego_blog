import { Component, ElementRef, HostListener, inject } from '@angular/core';
import { LanguageSelector } from '../language-selector/language-selector';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ROUTES } from '../../app.routes';
import { NgClass } from '@angular/common';

interface HeaderLink {
  label: string;
  route: string;
}

@Component({
  selector: 'app-header',
  imports: [NgClass, TranslatePipe, RouterLink, RouterLinkActive, LanguageSelector],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {

    private elementRef = inject(ElementRef);

    scrolled = false;
    menuOpen = false;

    @HostListener('window:scroll')
    onScroll() {
      this.scrolled = window.scrollY > 40;
    }

    @HostListener('document:click', ['$event'])
    clickOutside(event: MouseEvent) {
      if (!this.elementRef.nativeElement.contains(event.target)) {
          this.menuOpen = false;
      }
    }

    links: HeaderLink[] = [
    {
      label: 'HOME',
      route: '/'
    },
    {
      label: 'WORK_EXPERIENCE',
      route: '/'+ROUTES.WORK_EXPERIENCE
    },
    {
      label: 'SKILLS',
      route: '/'+ROUTES.SKILLS
    },
    {
      label: 'GALLERY',
      route: '/'+ROUTES.GALLERY
    },
    {
      label: 'CONTACTS',
      route: '/'+ROUTES.CONTACTS
    }
  ];

}
