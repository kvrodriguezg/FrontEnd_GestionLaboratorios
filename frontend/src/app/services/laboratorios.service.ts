import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface Laboratorio {
  id: number;
  nombre: string;
  categoria: string; //'clinico', 'investigacion', 'educativo', 'industrial'
  descripcion: string;
  ubicacion: string;
  capacidad: number;
  imagen: string;
  equipamiento: string[];
  estado: 'disponible' | 'mantenimiento';
}

@Injectable({
  providedIn: 'root'
})
export class LaboratoriosService {
  private apiUrl = '';

  constructor(private http: HttpClient) {
    const hostname = window.location.hostname;
    const protocol = window.location.protocol;

    if (hostname.includes('play-with-docker.com')) {
      // Reemplazar puerto del frontend (-4200 o -80) por puerto del microservicio (-8082)
      let newHostname = hostname.replace(/-4200|-80/, '-8082');
      this.apiUrl = `${protocol}//${newHostname}/api/laboratorios`;
    } else {
      this.apiUrl = 'http://localhost:8082/api/laboratorios';
    }
    console.log('LaboratoriosService API URL calculada:', this.apiUrl);
  }

  getLaboratorios(): Observable<Laboratorio[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      map(data => data.map(lab => this.mapBackendToFrontend(lab))),
      catchError(this.handleError<Laboratorio[]>('getLaboratorios', []))
    );
  }

  getLaboratoriosPorCategoria(categoria: string): Observable<Laboratorio[]> {
    return this.http.get<any[]>(`${this.apiUrl}/buscar?tipo=${categoria}`).pipe(
      map(data => data.map(lab => this.mapBackendToFrontend(lab))),
      catchError(this.handleError<Laboratorio[]>('getLaboratoriosPorCategoria', []))
    );
  }

  getLaboratorioPorId(id: number): Observable<Laboratorio | undefined> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(lab => this.mapBackendToFrontend(lab)),
      catchError(this.handleError<Laboratorio>('getLaboratorioPorId'))
    );
  }

  agregarLaboratorio(laboratorio: Laboratorio): Observable<Laboratorio> {
    const backendLab = this.mapFrontendToBackend(laboratorio);
    return this.http.post<any>(this.apiUrl, backendLab).pipe(
      map(lab => this.mapBackendToFrontend(lab)),
      catchError(this.handleError<Laboratorio>('agregarLaboratorio'))
    );
  }

  actualizarLaboratorio(laboratorio: Laboratorio): Observable<Laboratorio> {
    const backendLab = this.mapFrontendToBackend(laboratorio);
    return this.http.put<any>(`${this.apiUrl}/${laboratorio.id}`, backendLab).pipe(
      map(lab => this.mapBackendToFrontend(lab)),
      catchError(this.handleError<Laboratorio>('actualizarLaboratorio'))
    );
  }

  eliminarLaboratorio(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError<void>('eliminarLaboratorio'))
    );
  }

  private mapBackendToFrontend(backendLab: any): Laboratorio {
    return {
      id: backendLab.id,
      nombre: backendLab.nombre,
      categoria: backendLab.tipoAnalisis || 'general',
      descripcion: backendLab.descripcion || 'Descripción no disponible',
      ubicacion: backendLab.ubicacion || 'Ubicación no disponible',
      capacidad: backendLab.capacidad,
      imagen: backendLab.imagen || 'assets/img/lab_clinico.png',
      equipamiento: [],
      estado: backendLab.estado === 'ACTIVO' ? 'disponible' : 'mantenimiento'
    };
  }

  private mapFrontendToBackend(frontendLab: Laboratorio): any {
    return {
      nombre: frontendLab.nombre,
      capacidad: frontendLab.capacidad,
      estado: frontendLab.estado === 'disponible' ? 'ACTIVO' : 'INACTIVO',
      tipoAnalisis: frontendLab.categoria,
      descripcion: frontendLab.descripcion,
      ubicacion: frontendLab.ubicacion,
      imagen: frontendLab.imagen
    };
  }

  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(`${operation} failed: ${error.message}`);
      return of(result as T);
    };
  }
}
