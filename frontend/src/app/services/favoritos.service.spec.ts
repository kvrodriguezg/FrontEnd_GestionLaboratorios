import { TestBed } from '@angular/core/testing';
import { FavoritosService } from './favoritos.service';

describe('FavoritosService', () => {
  let service: FavoritosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FavoritosService);

    let store: { [key: string]: string } = {};

    spyOn(localStorage, 'getItem').and.callFake((key: string) => {
      return store[key] || null;
    });

    spyOn(localStorage, 'setItem').and.callFake((key: string, value: string) => {
      store[key] = value;
    });

    spyOn(localStorage, 'removeItem').and.callFake((key: string) => {
      delete store[key];
    });
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should retrieve empty session if none exists', () => {
    expect(service.obtenerSesion()).toBeNull();
  });

  it('should retrieve empty favorites if none exist', () => {
    expect(service.obtenerFavoritos()).toEqual([]);
  });

  it('should save and retrieve favorites', () => {
    const favs = [{ laboratorioId: 1, email: 'test@test.com' }];
    service.guardarFavoritos(favs);
    expect(service.obtenerFavoritos()).toEqual(favs);
  });

  it('should return false for esFavorito if not logged in or empty', () => {
    expect(service.esFavorito(1)).toBeFalse();
  });

  it('should return true for esFavorito if matches', () => {
    const email = 'test@test.com';
    localStorage.setItem('sesion', JSON.stringify({ email, tipo: 'normal' }));
    service.guardarFavoritos([{ laboratorioId: 1, email }]);

    expect(service.esFavorito(1)).toBeTrue();
  });

  it('should return false for esFavorito if does not match', () => {
    const email = 'test@test.com';
    localStorage.setItem('sesion', JSON.stringify({ email, tipo: 'normal' }));
    service.guardarFavoritos([{ laboratorioId: 2, email }]);

    expect(service.esFavorito(1)).toBeFalse();
  });

  it('should redirect to login if alternarFavorito called without session', () => {
    const result = service.alternarFavorito(1);
    expect(result).toBe('login');
    expect(localStorage.setItem).toHaveBeenCalledWith('redirigirDespues', location.pathname);
  });

  it('should redirect to login if alternarFavorito called with non-normal user', () => {
    localStorage.setItem('sesion', JSON.stringify({ email: 'admin@test.com', tipo: 'admin' }));
    const result = service.alternarFavorito(1);
    expect(result).toBe('login');
  });

  it('should add favorite if logic passes', () => {
    const email = 'user@test.com';
    localStorage.setItem('sesion', JSON.stringify({ email, tipo: 'normal' }));

    const msg = service.alternarFavorito(1);
    expect(msg).toContain('agregado');
    expect(service.esFavorito(1)).toBeTrue();
  });

  it('should remove favorite if already exists', () => {
    const email = 'user@test.com';
    localStorage.setItem('sesion', JSON.stringify({ email, tipo: 'normal' }));
    service.guardarFavoritos([{ laboratorioId: 1, email }]);

    const msg = service.alternarFavorito(1);
    expect(msg).toContain('eliminado');
    expect(service.esFavorito(1)).toBeFalse();
  });
});
