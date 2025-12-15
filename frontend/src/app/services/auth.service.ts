import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { UsuariosService } from './usuarios.service';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private router: Router, private usuariosService: UsuariosService) {
  }

  login(email: string, password: string): Observable<boolean> {
    if (!this.validarEmail(email) || !this.validarPassword(password)) {
      return of(false);
    }

    return this.usuariosService.login(email, password).pipe(
      map(user => {
        if (user) {
          localStorage.setItem('sesion', JSON.stringify({
            logueado: true,
            email: user.email,
            tipo: user.tipo
          }));
          return true;
        }
        return false;
      })
    );
  }

  private validarEmail(email: string): boolean {
    // Regex safer for SonarQube (limits repetition)
    const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    return regex.test(email);
  }

  private validarPassword(password: string): boolean {
    // Simple validation, or match the one in register component
    return true;
  }

  getCurrentUser() {
    const session = localStorage.getItem('sesion');
    return session ? JSON.parse(session) : null;
  }

  logout() {
    localStorage.removeItem('sesion');
    this.router.navigate(['/login']);
  }
}