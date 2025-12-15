import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FavoritesComponent } from './favorites.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FavoritosService } from 'src/app/services/favoritos.service';
import { LaboratoriosService } from 'src/app/services/laboratorios.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('FavoritesComponent', () => {
  let component: FavoritesComponent;
  let fixture: ComponentFixture<FavoritesComponent>;
  let favoritosServiceSpy: jasmine.SpyObj<FavoritosService>;
  let laboratoriosServiceSpy: jasmine.SpyObj<LaboratoriosService>;
  let routerSpy: jasmine.SpyObj<Router>;

  const mockLabs = [
    { id: 1, nombre: 'Lab 1', email: 'user@test.com' },
    { id: 2, nombre: 'Lab 2', email: 'other@test.com' }
  ];

  const mockSession = { email: 'user@test.com', tipo: 'normal' };

  beforeEach(async () => {
    const fSpy = jasmine.createSpyObj('FavoritosService', ['obtenerFavoritos', 'obtenerSesion', 'alternarFavorito']);
    const lSpy = jasmine.createSpyObj('LaboratoriosService', ['getLaboratorios']);
    const rSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      declarations: [FavoritesComponent],
      imports: [HttpClientTestingModule],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: FavoritosService, useValue: fSpy },
        { provide: LaboratoriosService, useValue: lSpy },
        { provide: Router, useValue: rSpy }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FavoritesComponent);
    component = fixture.componentInstance;
    favoritosServiceSpy = TestBed.inject(FavoritosService) as jasmine.SpyObj<FavoritosService>;
    laboratoriosServiceSpy = TestBed.inject(LaboratoriosService) as jasmine.SpyObj<LaboratoriosService>;
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should create', () => {
    favoritosServiceSpy.obtenerSesion.and.returnValue(mockSession);
    favoritosServiceSpy.obtenerFavoritos.and.returnValue([]);
    laboratoriosServiceSpy.getLaboratorios.and.returnValue(of([]));

    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should redirect if no session', () => {
    favoritosServiceSpy.obtenerSesion.and.returnValue(null);
    favoritosServiceSpy.obtenerFavoritos.and.returnValue([]);
    spyOn(window, 'alert');

    fixture.detectChanges();

    expect(window.alert).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should redirect if admin session', () => {
    favoritosServiceSpy.obtenerSesion.and.returnValue({ email: 'admin', tipo: 'admin' });
    favoritosServiceSpy.obtenerFavoritos.and.returnValue([]);
    spyOn(window, 'alert');

    fixture.detectChanges();

    expect(window.alert).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should load favorites for logged user', () => {
    favoritosServiceSpy.obtenerSesion.and.returnValue(mockSession);
    // Favorites stored as { laboratorioId, email }
    favoritosServiceSpy.obtenerFavoritos.and.returnValue([
      { laboratorioId: 1, email: 'user@test.com' },
      { laboratorioId: 3, email: 'other@test.com' } // Should be ignored
    ]);

    laboratoriosServiceSpy.getLaboratorios.and.returnValue(of([
      { id: 1, nombre: 'Lab 1' },
      { id: 2, nombre: 'Lab 2' }
    ] as any));

    fixture.detectChanges();

    expect(component.laboratoriosFavoritos.length).toBe(1);
    expect(component.laboratoriosFavoritos[0].id).toBe(1);
    expect(component.laboratoriosFavoritos[0].esFavorito).toBeTrue();
  });

  it('should remove favorite from list when managing', () => {
    favoritosServiceSpy.obtenerSesion.and.returnValue(mockSession);
    favoritosServiceSpy.obtenerFavoritos.and.returnValue([{ laboratorioId: 1, email: 'user@test.com' }]);
    laboratoriosServiceSpy.getLaboratorios.and.returnValue(of([{ id: 1, nombre: 'Lab 1' }] as any));

    fixture.detectChanges();
    // Setup done, now act
    component.manejarFavorito(1);

    expect(favoritosServiceSpy.alternarFavorito).toHaveBeenCalledWith(1);
    expect(component.laboratoriosFavoritos.length).toBe(0);
  });

  it('should open modal', () => {
    favoritosServiceSpy.obtenerSesion.and.returnValue(mockSession);
    favoritosServiceSpy.obtenerFavoritos.and.returnValue([]);
    laboratoriosServiceSpy.getLaboratorios.and.returnValue(of([]));
    fixture.detectChanges();

    // Mock modal instance since it's created in ngAfterViewInit using Bootstrap
    // We can't easily mock the local variable `modalInstance` without casting to any
    const mockModalInstance = { show: jasmine.createSpy('show') };
    (component as any).modalInstance = mockModalInstance;

    const lab = { id: 1 } as any;
    component.abrirModal(lab);

    expect(component.laboratorioSeleccionado).toBe(lab);
    expect(mockModalInstance.show).toHaveBeenCalled();
  });
});
