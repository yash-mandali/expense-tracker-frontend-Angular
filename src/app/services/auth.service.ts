import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { LoginDTO, Register, LoginResponse, UserProfile } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API = 'https://localhost:7229/api/Auth';
  private readonly userIdSignal = signal<number>(0);
  private readonly userProfileSignal = signal<UserProfile | null>(null);

  userId = this.userIdSignal.asReadonly();
  userProfile = this.userProfileSignal.asReadonly();

  constructor(private http: HttpClient, private router: Router) {
    const savedUserId = localStorage.getItem('userId');
    const savedProfile = localStorage.getItem('userProfile');
    if (savedUserId) this.userIdSignal.set(+savedUserId);
    if (savedProfile) this.userProfileSignal.set(JSON.parse(savedProfile));
  }

  register(data: Register): Observable<any> {
    return this.http.post(`${this.API}/Register`, data);
  }

  login(data: LoginDTO): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API}/Login`, data).pipe(
      tap(res => {
        this.userIdSignal.set(res.userId);
        localStorage.setItem('userId', res.userId.toString());
        localStorage.setItem('token', res.token);
        this.fetchProfile(res.userId);
      })
    );
  }

  fetchProfile(id: number): void {
    this.getProfile(id).subscribe(profile => {
      this.userProfileSignal.set(profile);
      localStorage.setItem('userProfile', JSON.stringify(profile));
    });
  }

  getProfile(id: number): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.API}/getUserProfileData`, {
      params: { id },
      headers: this.getAuthHeaders()
    });
  }

  loadProfileOnStartup(): void {
    const userId = this.userIdSignal();
    if (userId) {
      this.fetchProfile(userId);
    }
  }

  logout(): void {
    this.userIdSignal.set(0);
    this.userProfileSignal.set(null);
    localStorage.removeItem('userId');
    localStorage.removeItem('token');
    localStorage.removeItem('userProfile');
    this.router.navigate(['/login']);
  }

  getUserId(): number {
    return this.userIdSignal();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }
}
