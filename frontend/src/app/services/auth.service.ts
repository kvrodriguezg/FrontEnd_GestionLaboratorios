import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private router: Router) {
    this.initializeUsers();
  }

  private initializeUsers() {
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');

    const existeAdmin = usuarios.some((user: any) => user.email === 'admin@laboratorios.com');
    if (!existeAdmin) {
      const admin = {
        nombre: "Administrador",
        rut: "11111111-1",
        email: "admin@laboratorios.com",
        telefono: "999999999",
        password: "Admin123*",
        fechaNacimiento: "1990-10-01",
        tipo: "admin"
      };
      usuarios.push(admin);
    }

    const existeUser = usuarios.some((user: any) => user.email === 'user@laboratorios.com');
    if (!existeUser) {
      const user = {
        nombre: "Usuario Normal",
        rut: "22222222-2",
        email: "user@laboratorios.com",
        telefono: "888888888",
        password: "User123*",
        fechaNacimiento: "1995-05-15",
        tipo: "normal"
      };
      usuarios.push(user);
    }

    if (!existeAdmin || !existeUser) {
      localStorage.setItem('usuarios', JSON.stringify(usuarios));
      console.log("Usuarios iniciales creados por defecto.");
    }
  }

  login(email: string, password: string): boolean {
    if (!this.validarEmail(email) || !this.validarPassword(password)) {
      return false;
    }

    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const usuario = usuarios.find((u: any) => u.email === email && u.password === password);

    if (usuario) {
      localStorage.setItem('sesion', JSON.stringify({
        logueado: true,
        email: usuario.email,
        tipo: usuario.tipo
      }));
      return true;
    }
    return false;
  }

  private validarEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  private validarPassword(password: string): boolean {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,20}$/;
    return regex.test(password);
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