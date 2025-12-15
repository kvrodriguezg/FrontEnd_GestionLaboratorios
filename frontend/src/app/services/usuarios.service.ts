import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';

export interface Usuario {
    id?: number;
    nombre: string;
    rut?: string;
    email: string;
    telefono: string;
    password?: string;
    fechaNacimiento?: string;
    tipo: string;
}

@Injectable({
    providedIn: 'root'
})
export class UsuariosService {
    private apiUrl = '';

    constructor(private http: HttpClient) {
        const hostname = window.location.hostname;
        const protocol = window.location.protocol;

        // Detectar si estamos en Play with Docker
        if (hostname.includes('play-with-docker.com')) {
            // PWD formato: ip172-18-0-18-d4vlq...-4200.direct.labs...
            // Queremos:    ip172-18-0-18-d4vlq...-8081.direct.labs...

            // Reemplaza -4200 O -80 por -8081 (solo la primera coincidencia)
            let newHostname = hostname.replace(/-4200|-80/, '-8081');
            // Si por alguna razón no estaba el puerto en el nombre (caso raro), lo intentamos construir
            if (newHostname === hostname) {
                // Fallback o lógica adicional si fuera necesaria
            }

            this.apiUrl = `${protocol}//${newHostname}/api/usuarios`;
        } else {
            // Localhost fallback
            this.apiUrl = 'http://localhost:8081/api/usuarios';
            // Si estamos en localhost pero con otro puerto en el navegador, aún así apuntamos al 8081
        }

        console.log('UsuariosService API URL calculada:', this.apiUrl);
    }

    getUsuarios(): Observable<Usuario[]> {
        console.log('Solicitando usuarios a:', this.apiUrl);
        return this.http.get<any[]>(this.apiUrl).pipe(
            map(users => {
                console.log('Usuarios recibidos del backend:', users);
                return users.map(u => this.mapBackendToFrontend(u));
            }),
            catchError(error => {
                console.error('Error en getUsuarios:', error);
                return this.handleError<Usuario[]>('getUsuarios', [])(error);
            })
        );
    }

    getUsuarioByEmail(email: string): Observable<Usuario | undefined> {
        const normalizedEmail = email.toLowerCase().trim();
        console.log('Buscando usuario por email:', normalizedEmail);
        return this.getUsuarios().pipe(
            map(usuarios => {
                const found = usuarios.find(u => u.email.toLowerCase().trim() === normalizedEmail);
                console.log(`Usuario encontrado para ${normalizedEmail}:`, found);
                return found;
            })
        );
    }

    agregarUsuario(usuario: Usuario): Observable<boolean> {
        return this.emailExists(usuario.email.toLowerCase().trim()).pipe(
            switchMap(exists => {
                if (exists) {
                    return of(false);
                }
                const backendUser = this.mapFrontendToBackend(usuario);
                return this.http.post<any>(this.apiUrl, backendUser).pipe(
                    map(() => true),
                    catchError(() => of(false))
                );
            })
        );
    }

    actualizarUsuario(usuarioActualizado: Usuario, emailOriginal: string): Observable<boolean> {
        return this.getUsuarioByEmail(emailOriginal).pipe(
            switchMap(user => {
                if (!user || !user.id) return of(false);

                // Normalizamos para comparar cambios reales
                if (usuarioActualizado.email.toLowerCase().trim() !== emailOriginal.toLowerCase().trim()) {
                    return this.emailExists(usuarioActualizado.email).pipe(
                        switchMap(exists => {
                            if (exists) return of(false);
                            return this.performUpdate(user.id!, usuarioActualizado);
                        })
                    );
                }

                return this.performUpdate(user.id, usuarioActualizado);
            })
        );
    }

    private performUpdate(id: number, usuario: Usuario): Observable<boolean> {
        const backendUser = this.mapFrontendToBackend(usuario);
        return this.http.put(`${this.apiUrl}/${id}`, backendUser).pipe(
            map(() => true),
            catchError(error => {
                console.error('Error en performUpdate:', error);
                throw error; // Propagate error to component
            })
        );
    }

    eliminarUsuario(email: string): Observable<boolean> {
        return this.getUsuarioByEmail(email).pipe(
            switchMap(user => {
                if (!user || !user.id) return of(false);
                return this.http.delete(`${this.apiUrl}/${user.id}`).pipe(
                    map(() => true),
                    catchError(() => of(false))
                );
            })
        );
    }

    login(email: string, password: string): Observable<Usuario | null> {
        return this.http.post<any>(`${this.apiUrl}/login`, { email: email.toLowerCase().trim(), password }).pipe(
            map(user => this.mapBackendToFrontend(user)),
            catchError(this.handleError<Usuario | null>('login', null))
        );
    }

    emailExists(email: string): Observable<boolean> {
        const normalizedEmail = email.toLowerCase().trim();
        return this.getUsuarios().pipe(
            map(usuarios => usuarios.some(u => u.email.toLowerCase().trim() === normalizedEmail))
        );
    }

    private mapBackendToFrontend(backendUser: any): Usuario {
        return {
            id: backendUser.id,
            nombre: backendUser.nombre,
            rut: '123456789',
            email: backendUser.email,
            telefono: '912345678',
            password: backendUser.password,
            fechaNacimiento: '1990-01-01',
            tipo: backendUser.rol === 'ADMIN' ? 'admin' : 'normal'
        };
    }

    private mapFrontendToBackend(frontendUser: Usuario): any {
        return {
            nombre: frontendUser.nombre,
            email: frontendUser.email,
            rol: frontendUser.tipo === 'admin' ? 'ADMIN' : 'USER',
            password: frontendUser.password
        };
    }

    private handleError<T>(operation = 'operation', result?: T) {
        return (error: any): Observable<T> => {
            console.error(`${operation} failed: ${error.message}`);
            return of(result as T);
        };
    }
}
