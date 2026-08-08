import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  form = { email: 'yash@gmail.com', passwordHash: '123123' };
  loading = signal(false);
  error = signal('');

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit() {
    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.form).subscribe({
      next: () => { this.router.navigate(['/dashboard']); this.loading.set(false); },
      error: (err) => { this.error.set(err.error?.message || 'Login failed'); this.loading.set(false); }
    });
  }
}
