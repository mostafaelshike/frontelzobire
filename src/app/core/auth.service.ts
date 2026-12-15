import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AuthResponse {
  message: string;
  token: string;
  role: string;
  user: { _id: string; name: string; email: string; phone: string };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly usersUrl = `${environment.apiUrl}/users`;
  private readonly authenticatedSubject: BehaviorSubject<boolean>;
  readonly authenticated$: Observable<boolean>;

  constructor(private readonly http: HttpClient) {
    this.authenticatedSubject = new BehaviorSubject(this.isLoggedIn());
    this.authenticated$ = this.authenticatedSubject.asObservable();
  }

  login(identifier: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.usersUrl}/login`, {
      phone: identifier,
      password
    }).pipe(
      tap((response) => {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('authToken', response.token);
          localStorage.setItem('authUser', JSON.stringify(response.user));
        }
        this.authenticatedSubject.next(true);
      })
    );
  }

  register(name: string, email: string, phone: string, password: string): Observable<unknown> {
    return this.http.post(`${this.usersUrl}/register`, { name, email, phone, password });
  }

  getProfile(): Observable<{ user: AuthResponse['user'] }> {
    return this.http.get<{ user: AuthResponse['user'] }>(`${this.usersUrl}/profile`);
  }

  isLoggedIn(): boolean {
    if (typeof localStorage === 'undefined') return false;
    return !!localStorage.getItem('authToken');
  }

  getCurrentUser(): AuthResponse['user'] | null {
    if (typeof localStorage === 'undefined') return null;
    const u = localStorage.getItem('authUser');
    return u ? JSON.parse(u) : null;
  }

  logout(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
    }
    this.authenticatedSubject.next(false);
  }
}