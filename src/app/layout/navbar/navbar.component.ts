import { Component, signal, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  menuOpen = signal(false);
  loggingOut = signal(false);

  constructor(public auth: AuthService) {}

  ngOnInit() {
    this.auth.loadProfileOnStartup();
  }

  getInitials(): string {
    const profile = this.auth.userProfile();
    if (profile?.fullName) {
      return profile.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return String(this.auth.userId());
  }

  getDisplayName(): string {
    const profile = this.auth.userProfile();
    return profile?.fullName || `User #${this.auth.userId()}`;
  }

  onLogout() {
    this.loggingOut.set(true);
    setTimeout(() => {
      this.auth.logout();
    }, 800);
  }
}
