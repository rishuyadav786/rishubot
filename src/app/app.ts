import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastHostComponent } from './components/shared/toast/toast-host.component';
import { SettingsStore } from './core/stores/settings.store';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastHostComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  // Injecting SettingsStore here boots it as soon as the app starts so the
  // theme/accent effects it owns apply before first paint.
  private readonly settings = inject(SettingsStore);
}
