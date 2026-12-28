import { Routes } from '@angular/router';
import { AppShellComponent } from './components/layout/app-shell/app-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    children: [
      { path: '', redirectTo: 'chat', pathMatch: 'full' },
      {
        path: 'chat',
        loadComponent: () => import('./pages/chat-page/chat-page.component').then((m) => m.ChatPageComponent),
      },
      {
        path: 'chat/:id',
        loadComponent: () => import('./pages/chat-page/chat-page.component').then((m) => m.ChatPageComponent),
      },
      {
        path: 'explore',
        loadComponent: () => import('./pages/explore-page/explore-page.component').then((m) => m.ExplorePageComponent),
      },
      {
        path: 'settings',
        loadComponent: () => import('./pages/settings-page/settings-page.component').then((m) => m.SettingsPageComponent),
      },
      { path: '**', redirectTo: 'chat' },
    ],
  },
];
