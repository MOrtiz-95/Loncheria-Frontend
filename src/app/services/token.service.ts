import { Injectable } from '@angular/core';

export interface DecodedToken {
  id: string;
  email: string;
  role: 'user' | 'admin';
  iat: number;
  exp: number;
}

@Injectable({
  providedIn: 'root'
})
export class TokenService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'current_user';

  /**
   * Guarda el token JWT en localStorage
   */
  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  /**
   * Obtiene el token JWT almacenado
   */
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Elimina el token JWT del almacenamiento
   */
  removeToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  /**
   * Verifica si existe un token válido (no expirado)
   */
  isTokenValid(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const decoded = this.decodeToken(token);
      if (!decoded) return false;

      // Verificar si el token ha expirado
      const currentTime = Math.floor(Date.now() / 1000);
      return decoded.exp > currentTime;
    } catch {
      return false;
    }
  }

  /**
   * Decodifica el JWT (sin validar firma, solo payload)
   */
  decodeToken(token?: string): DecodedToken | null {
    try {
      const tokenToDecode = token || this.getToken();
      if (!tokenToDecode) return null;

      const parts = tokenToDecode.split('.');
      if (parts.length !== 3) return null;

      const decoded = JSON.parse(
        atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))
      );

      return decoded as DecodedToken;
    } catch {
      return null;
    }
  }

  /**
   * Obtiene el rol del usuario del token
   */
  getRole(): 'user' | 'admin' | null {
    const decoded = this.decodeToken();
    return decoded?.role || null;
  }

  /**
   * Obtiene el ID del usuario del token
   */
  getUserId(): string | null {
    const decoded = this.decodeToken();
    return decoded?.id || null;
  }

  /**
   * Obtiene el email del usuario del token
   */
  getUserEmail(): string | null {
    const decoded = this.decodeToken();
    return decoded?.email || null;
  }

  /**
   * Guarda los datos del usuario
   */
  setUser(user: any): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  /**
   * Obtiene los datos del usuario almacenados
   */
  getUser(): any {
    const userStr = localStorage.getItem(this.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  /**
   * Elimina los datos del usuario
   */
  removeUser(): void {
    localStorage.removeItem(this.USER_KEY);
  }

  /**
   * Limpia toda la información de autenticación
   */
  clearAuth(): void {
    this.removeToken();
    this.removeUser();
  }
}
