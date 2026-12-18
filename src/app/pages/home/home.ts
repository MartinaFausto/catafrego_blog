import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Hero } from '../../components/hero/hero';
import { Counters } from '../../components/counters/counters';
import { Reveal } from '../../shared/motion/reveal';
import { Parallax } from '../../shared/motion/parallax';

type Season = 'winter' | 'summer';

interface Service {
  key: string;
  icon: string;
  image: string;
  position: string;
  points: string[];
  season: Season;
}

@Component({
  selector: 'app-home',
  imports: [Hero, Counters, TranslatePipe, RouterLink, Reveal, Parallax],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {

  badges = ['ISIA Card', 'TD2', 'WFR', 'CAG 1'];

  /** Ogni lingua scritta nella sua lingua. */
  spokenLanguages = [
    { code: 'es', name: 'Español' },
    { code: 'en', name: 'English' },
    { code: 'it', name: 'Italiano' },
    { code: 'pt', name: 'Português' }
  ];

  marquee = ['SKI', 'TREK', 'EDU', 'COACH', 'CLIMB', 'SNOW', 'FIRST_AID', 'MAP'];

  season = signal<Season>('winter');

  services: Service[] = [
    { key: 'SKI', icon: 'pi-star', image: 'assets/imgs/neve.webp', position: '50% 50%', points: ['P1', 'P2', 'P3'], season: 'winter' },
    { key: 'TEAM', icon: 'pi-users', image: 'assets/imgs/perfil.webp', position: '50% 68%', points: ['P1', 'P2', 'P3'], season: 'winter' },
    { key: 'TREK', icon: 'pi-compass', image: 'assets/imgs/contacts.webp', position: '50% 60%', points: ['P1', 'P2', 'P3'], season: 'summer' },
    { key: 'EDU', icon: 'pi-book', image: 'assets/imgs/maps.webp', position: '50% 30%', points: ['P1', 'P2', 'P3'], season: 'summer' }
  ];

  visibleServices = computed(() => this.services.filter(service => service.season === this.season()));

  reasons = [
    { key: 'CERT', icon: 'pi-verified' },
    { key: 'SAFETY', icon: 'pi-shield' },
    { key: 'LANG', icon: 'pi-language' },
    { key: 'WORLD', icon: 'pi-globe' }
  ];

}
