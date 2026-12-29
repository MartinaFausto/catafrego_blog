import { Routes } from '@angular/router';
import { Home } from './pages/home/home';

export const ROUTES = {
  HOME: '',
  WORK_EXPERIENCE: 'work-experiences',
  CONTACTS: 'contacts',
  SKILLS: 'skills',
  GALLERY: 'gallery',
  DIARY: 'photo-diary'
} as const;

/**
 * La home è nel file principale, le altre pagine si scaricano a parte: il primo
 * caricamento è più leggero e il resto arriva in sottofondo (vedi app.config.ts).
 */
export const routes: Routes = [
    {
        path: ROUTES.HOME,
        component: Home
    },
    {
        path: ROUTES.WORK_EXPERIENCE,
        loadComponent: () => import('./pages/work-experience/work-experience').then(m => m.WorkExperience)
    },
    {
        path: ROUTES.SKILLS,
        loadComponent: () => import('./pages/skills/skills').then(m => m.Skills)
    },
    {
        path: ROUTES.GALLERY,
        loadComponent: () => import('./pages/gallery/gallery').then(m => m.Gallery)
    },
    {
        path: ROUTES.DIARY,
        loadComponent: () => import('./pages/photo-diary/photo-diary').then(m => m.PhotoDiary)
    },
    {
        path: ROUTES.CONTACTS,
        loadComponent: () => import('./pages/contacts/contacts').then(m => m.Contacts)
    },
    {
        path: '**',
        redirectTo: ROUTES.HOME,
        pathMatch: 'full'
    }
];
