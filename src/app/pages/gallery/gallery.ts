import { Component, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PageHero } from '../../components/page-hero/page-hero';
import { Reveal } from '../../shared/motion/reveal';

type Category = 'SNOW' | 'TEACHING' | 'TRAILS';

/** Riquadro del mosaico: normale, alto (2 righe), largo (2 colonne) o grande (2x2). */
type Shape = 'normal' | 'tall' | 'wide' | 'big';

interface Photo {
  /** Chiave della didascalia (GALLERY.PHOTOS.<key>). */
  key: string;
  category: Category;
  shape: Shape;
  /** Nome del file in assets/gallery, senza la misura (-480, -720, -960, -large). */
  file: string;
  /** Parte della foto da tenere visibile nel riquadro. */
  position?: string;
  /** Foto grande, se è già presente altrove nel sito. */
  large?: string;
}

/** Galleria: mosaico di foto con filtri e visualizzazione a tutto schermo. */
@Component({
  selector: 'app-gallery',
  imports: [TranslatePipe, PageHero, Reveal],
  templateUrl: './gallery.html',
  styleUrl: './gallery.scss',
})
export class Gallery {

  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  @ViewChild('viewer') private viewer!: ElementRef<HTMLDialogElement>;

  private readonly photos: Photo[] = [
    { key: 'SKI_TOURING', category: 'SNOW', shape: 'big', file: 'scialpinismo', position: '30% 60%' },
    { key: 'LESSON', category: 'TEACHING', shape: 'big', file: 'lezione-prato' },
    { key: 'ORDINO', category: 'SNOW', shape: 'tall', file: 'ordino-arcalis', position: '50% 60%' },
    { key: 'BACKPACKS', category: 'TRAILS', shape: 'tall', file: 'trekking-zaini', position: '70% 60%' },
    { key: 'MAPS', category: 'TEACHING', shape: 'tall', file: 'maps', position: '50% 45%', large: 'assets/imgs/maps.webp' },
    { key: 'FOREST', category: 'SNOW', shape: 'tall', file: 'bosco-innevato', position: '80% 52%' },
    { key: 'RIDGE', category: 'TRAILS', shape: 'wide', file: 'cresta' },
    { key: 'SUNSET', category: 'TRAILS', shape: 'big', file: 'tramonto', position: '50% 75%' },
    { key: 'BARILOCHE', category: 'TRAILS', shape: 'wide', file: 'bariloche', large: 'assets/imgs/bariloche.webp' },
    { key: 'MAP_LAKE', category: 'TEACHING', shape: 'big', file: 'cartina-lago' },
    { key: 'LAKESIDE', category: 'TRAILS', shape: 'tall', file: 'riva-lago', position: '50% 60%' },
    { key: 'TENTS', category: 'TRAILS', shape: 'tall', file: 'campo-tende', position: '30% 60%' },
    { key: 'VAN', category: 'SNOW', shape: 'wide', file: 'furgone-neve' },
    { key: 'BINOCULARS', category: 'TEACHING', shape: 'big', file: 'binocolo', position: '60% 70%' },
    { key: 'KIDS', category: 'TRAILS', shape: 'tall', file: 'bambini-sentiero', position: '50% 70%' },
    { key: 'FRESH_SNOW', category: 'SNOW', shape: 'tall', file: 'neve', position: '50% 72%', large: 'assets/imgs/neve.webp' },
    { key: 'GRAN_PARADISO', category: 'TRAILS', shape: 'tall', file: 'granparadiso', position: '50% 70%', large: 'assets/imgs/granparadiso.webp' },
    { key: 'GAME', category: 'TEACHING', shape: 'tall', file: 'gioco-prato', position: '40% 50%' },
    { key: 'GROUP', category: 'TRAILS', shape: 'tall', file: 'sentiero-gruppo', position: '70% 60%' },
    { key: 'PICNIC', category: 'TRAILS', shape: 'normal', file: 'merenda', position: '50% 60%' },
    { key: 'SCREE', category: 'TRAILS', shape: 'tall', file: 'lago-pietraia', position: '30% 60%' },
    { key: 'WOODS', category: 'TRAILS', shape: 'normal', file: 'sentiero-bosco', position: '40% 65%' },
    { key: 'SLEEPING_BAG', category: 'TRAILS', shape: 'normal', file: 'sacco-a-pelo', position: '50% 70%' },
    { key: 'VALLEY', category: 'TRAILS', shape: 'normal', file: 'valle', position: '50% 45%' },
    { key: 'LINE', category: 'TRAILS', shape: 'normal', file: 'fila-pascoli', position: '50% 52%' },
    { key: 'ROAD', category: 'TRAILS', shape: 'normal', file: 'strada-montagna', position: '60% 62%' },
  ];

  filter = signal<Category | 'ALL'>('ALL');
  filters = (['ALL', 'SNOW', 'TEACHING', 'TRAILS'] as const)
    .filter(name => name === 'ALL' || this.photos.some(photo => photo.category === name));

  visible = computed(() =>
    this.photos.filter(photo => this.filter() === 'ALL' || photo.category === this.filter()));

  private index = signal(0);
  opened = signal(false);
  current = computed(() => this.visible()[this.index()]);

  /** Immagine mostrata a tutto schermo e sue proporzioni. */
  shownSrc = signal('');
  ratio = signal(1);
  counter = computed(() => `${this.index() + 1} / ${this.visible().length}`);

  private touchX = 0;

  open(photo: Photo): void {
    this.opened.set(true);
    this.show(this.visible().indexOf(photo));
    this.viewer.nativeElement.showModal();
    document.documentElement.style.overflow = 'hidden';
  }

  close(): void {
    this.viewer.nativeElement.close();
  }

  /** Chiamato dal browser a ogni chiusura, anche con il tasto Esc. */
  onClosed(): void {
    this.opened.set(false);
    document.documentElement.style.overflow = '';
  }

  move(step: number): void {
    const total = this.visible().length;
    this.show((this.index() + step + total) % total);
  }

  onShown(event: Event): void {
    const image = event.target as HTMLImageElement;
    this.ratio.set(image.naturalWidth / image.naturalHeight);
  }

  /**
   * Mostra subito la miniatura, già scaricata, e la sostituisce con la foto grande
   * appena è pronta. Poi prepara la precedente e la successiva.
   */
  private async show(index: number): Promise<void> {
    const photos = this.visible();
    const photo = photos[index];
    this.index.set(index);
    const tile = this.host.nativeElement.querySelectorAll<HTMLImageElement>('.photo img')[index];
    this.shownSrc.set(tile?.complete && tile.currentSrc || `assets/gallery/${photo.file}-480.webp`);

    try {
      await this.preload(photo);
    } catch {
      return; // Rete assente: resta la miniatura.
    }
    if (!this.opened() || this.current() !== photo) {
      return;
    }
    this.shownSrc.set(this.largeSrc(photo));
    for (const step of [1, -1]) {
      this.preload(photos[(index + step + photos.length) % photos.length]).catch(() => {});
    }
  }

  private preload(photo: Photo): Promise<void> {
    const image = new Image();
    image.src = this.largeSrc(photo);
    return image.decode();
  }

  private largeSrc(photo: Photo): string {
    return photo.large ?? `assets/gallery/${photo.file}-large.webp`;
  }

  /** Un clic fuori dalla foto e dai pulsanti chiude. */
  onBackdrop(event: MouseEvent): void {
    if (!(event.target as HTMLElement).closest('img, button')) {
      this.close();
    }
  }

  onTouchStart(event: TouchEvent): void {
    this.touchX = event.touches[0].clientX;
  }

  onTouchEnd(event: TouchEvent): void {
    const distance = event.changedTouches[0].clientX - this.touchX;
    if (Math.abs(distance) > 50) {
      this.move(distance < 0 ? 1 : -1);
    }
  }

  ngOnDestroy(): void {
    document.documentElement.style.overflow = '';
  }
}
