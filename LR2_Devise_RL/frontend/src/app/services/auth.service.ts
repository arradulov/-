import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { LoginResponse } from '../models';

interface Session {
  token: string;
  username: string;
  role: string;
  expires: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'drone-lab-session';
  readonly session = signal<Session | null>(this.readSession());
  readonly isLoggedIn = computed(() => this.session() !== null);
  readonly isAdmin = computed(() => this.session()?.role === 'admin');
  private timer?: ReturnType<typeof setTimeout>;

  constructor(private http: HttpClient) {
    this.scheduleLogout();
  }

  login(login: string, password: string) {
    return this.http.post<LoginResponse>('/api/auth/login', { login, password }).pipe(
      tap(response => {
        // Роль нужна интерфейсу. Настоящую проверку доступа выполняет Web API.
        const payload = JSON.parse(atob(response.access_token.split('.')[1]
          .replace(/-/g, '+').replace(/_/g, '/')));
        const session: Session = {
          token: response.access_token,
          username: response.username,
          role: payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']
            ?? payload.role ?? 'user',
          expires: payload.exp * 1000
        };
        sessionStorage.setItem(this.storageKey, JSON.stringify(session));
        this.session.set(session);
        this.scheduleLogout();
      })
    );
  }

  logout() {
    clearTimeout(this.timer);
    sessionStorage.removeItem(this.storageKey);
    this.session.set(null);
  }

  private readSession(): Session | null {
    try {
      const session = JSON.parse(sessionStorage.getItem(this.storageKey) ?? 'null');
      if (session?.token && session.expires > Date.now()) return session;
    } catch { /* Повреждённую сессию считаем отсутствующей. */ }
    sessionStorage.removeItem(this.storageKey);
    return null;
  }

  private scheduleLogout() {
    clearTimeout(this.timer);
    const session = this.session();
    if (session) this.timer = setTimeout(() => this.logout(), session.expires - Date.now());
  }
}
