import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FavoritosService {
  private readonly STORAGE_KEY = 'favoritos_laboratorios';

  constructor() { }

  obtenerSesion(): any {
    return JSON.parse(localStorage.getItem('sesion') || 'null');
  }

  obtenerFavoritos(): any[] {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
  }

  guardarFavoritos(favoritos: any[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(favoritos));
  }

  esFavorito(laboratorioId: number): boolean {
    const sesion = this.obtenerSesion();
    const favoritos = this.obtenerFavoritos();
    return favoritos.some(item => item.email === sesion?.email && item.laboratorioId === laboratorioId);
  }

  alternarFavorito(laboratorioId: number): string {
    const sesion = this.obtenerSesion();

    if (!sesion || sesion.tipo !== 'normal') {
      localStorage.setItem('redirigirDespues', location.pathname);
      return 'login';
    }

    const favoritos = this.obtenerFavoritos();
    const index = favoritos.findIndex(item => item.email === sesion.email && item.laboratorioId === laboratorioId);

    let mensaje = '';
    if (index !== -1) {
      favoritos.splice(index, 1);
      mensaje = `Laboratorio eliminado de tus favoritos.`;
    } else {
      favoritos.push({ laboratorioId, email: sesion.email });
      mensaje = `Laboratorio agregado a tus favoritos.`;
    }

    this.guardarFavoritos(favoritos);
    return mensaje;
  }
}