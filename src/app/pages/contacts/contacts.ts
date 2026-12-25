import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PageHero } from '../../components/page-hero/page-hero';
import { Reveal } from '../../shared/motion/reveal';

@Component({
  selector: 'app-contacts',
  imports: [TranslatePipe, PageHero, Reveal],
  templateUrl: './contacts.html',
  styleUrl: './contacts.scss',
})
export class Contacts {

  contacts = [
    {
        name: 'Email',
        value: 'catafrego94@gmail.com',
        icon: 'assets/icons/maildotru.svg',
        link: 'mailto:catafrego94@gmail.com',
        cta: 'CONTACTS_PAGE.CTA_EMAIL'
    },
    {
        name: 'WhatsApp',
        value: '+39 3758756265',
        icon: 'assets/icons/whatsapp.svg',
        link: 'https://wa.me/393758756265',
        cta: 'CONTACTS_PAGE.CTA_WHATSAPP'
    },
    {
        name: 'Instagram',
        value: '@catafrego',
        icon: 'assets/icons/instagram.svg',
        link: 'https://instagram.com/catafrego',
        cta: 'CONTACTS_PAGE.CTA_INSTAGRAM'
    },
    {
        name: 'LinkedIn',
        value: 'Catalina Fregonese',
        icon: 'assets/icons/linkedin.svg',
        link: 'https://www.linkedin.com/in/catalinafregonese/',
        cta: 'CONTACTS_PAGE.CTA_LINKEDIN'
    }
];

}
