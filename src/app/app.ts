import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './layout/navbar/navbar.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent],
  template: `
    @if (showNav) {
      <app-navbar />
    }
    <main [class.with-nav]="showNav">
      <router-outlet />
    </main>
  `,
  styles: [`
    main.with-nav {
      padding-top: 64px;
    }
  `]
})
export class App {
  get showNav(): boolean {
    return !['/login', '/register'].includes(window.location.pathname);
  }
}
