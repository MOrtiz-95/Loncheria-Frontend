import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { TokenService } from './token.service';

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface User {
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  role?: 'user' | 'admin';
  cart?: any[];
  location?: string;
  payMethod?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5000/api';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  public isAdmin = signal(false);

  constructor(
    private http: HttpClient,
    private tokenService: TokenService
  ) {
    // Verificar si hay un token válido al inicializar
    if (this.tokenService.isTokenValid()) {
      const user = this.tokenService.getUser();
      if (user) {
        this.currentUserSubject.next(user);
        this.isAdmin.set(user.role === 'admin');
      }
    } else {
      // Limpiar si el token ha expirado
      this.tokenService.clearAuth();
    }
  }

  /**
   * Inicia sesión con email y contraseña
   */
  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/auth/login`,
      { email, password }
    ).pipe(
      tap(response => {
        this.handleAuthResponse(response);
      }),
      catchError(error => {
        throw error;
      })
    );
  }

  /**
   * Registra un nuevo usuario
   */
  register(userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
  }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/auth/register`,
      userData
    ).pipe(
      tap(response => {
        this.handleAuthResponse(response);
      }),
      catchError(error => {
        throw error;
      })
    );
  }

  /**
   * Obtiene el usuario actual autenticado
   */
  getCurrentUserFromApi(): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/auth/me`
    ).pipe(
      tap(response => {
        if (response.user) {
          this.handleUser(response.user);
        }
      })
    );
  }

  /**
   * Cierra sesión
   */
  logout(): void {
    this.tokenService.clearAuth();
    this.currentUserSubject.next(null);
    this.isAdmin.set(false);
  }

  /**
   * Obtiene el usuario actual desde el BehaviorSubject
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Verifica si el usuario está autenticado
   */
  isAuthenticated(): boolean {
    return this.tokenService.isTokenValid() && this.currentUserSubject.value !== null;
  }

  /**
   * Obtiene el token JWT actual
   */
  getToken(): string | null {
    return this.tokenService.getToken();
  }

  /**
   * Obtiene el rol del usuario actual
   */
  getUserRole(): 'user' | 'admin' | null {
    return this.tokenService.getRole();
  }

  /**
   * Obtiene el ID del usuario actual
   */
  getUserId(): string | null {
    return this.tokenService.getUserId();
  }

  /**
   * Maneja la respuesta de autenticación y almacena token y usuario
   */
  private handleAuthResponse(response: AuthResponse): void {
    if (response.token && response.user) {
      this.tokenService.setToken(response.token);
      this.handleUser(response.user);
    }
  }

  /**
   * Maneja el almacenamiento de datos del usuario
   */
  private handleUser(user: User): void {
    this.tokenService.setUser(user);
    this.currentUserSubject.next(user);
    this.isAdmin.set(user.role === 'admin');
  }
}


