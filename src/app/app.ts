import { Component, signal, inject  } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateUtility } from '../app/utils/translate-utility';
import { Seo } from './utils/seo';
import { UpdateCheck } from './utils/update-check';
import { Header } from './components/header/header';
import { Footer } from './components/footer/footer';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})

export class App {
  protected readonly title = signal('Catalina Fregonese');

  private initLanguage = inject(TranslateUtility).initLanguage();

  constructor() {
    inject(Seo).init();
    inject(UpdateCheck).init();
  }
}
