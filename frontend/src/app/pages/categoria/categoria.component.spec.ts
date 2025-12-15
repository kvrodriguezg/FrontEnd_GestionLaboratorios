import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoriaComponent } from './categoria.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { FavoritosService } from 'src/app/services/favoritos.service';
import { LaboratoriosService } from 'src/app/services/laboratorios.service';

const mockFavoritosService = {
  esFavorito: (id: number) => false,
  alternarFavorito: (id: number) => 'Agregado'
};

const mockLaboratoriosService = {
  getLaboratoriosPorCategoria: (categoria: string) => of([
    {
      id: 1,
      nombre: 'Laboratorio 1',
      categoria: 'clinico',
      descripcion: 'Desc',
      ubicacion: 'Ubicacion',
      capacidad: 10,
      imagen: 'img.png',
      equipamiento: [],
      estado: 'disponible'
    }
  ])
};

const mockRouter = {
  navigate: jasmine.createSpy('navigate')
};

describe('CategoriaComponent', () => {
  let component: CategoriaComponent;
  let fixture: ComponentFixture<CategoriaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CategoriaComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of({
              get: (key: string) => (key === 'tipo' ? 'clinico' : null)
            }),
            snapshot: {
              paramMap: {
                get: (key: string) => (key === 'tipo' ? 'clinico' : null)
              }
            }
          }
        },
        { provide: FavoritosService, useValue: mockFavoritosService },
        { provide: LaboratoriosService, useValue: mockLaboratoriosService },
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('debe cargar laboratorios y asignar esFavorito en ngOnInit', () => {
    const favoritosService = TestBed.inject(FavoritosService);
    spyOn(favoritosService, 'esFavorito').and.returnValue(true);

    component.ngOnInit();

    expect(component.laboratorios.length).toBe(1);
    expect(component.laboratorios[0].nombre).toBe('Laboratorio 1');
    expect(component.laboratorios[0].esFavorito).toBeTrue();
  });

  it('debe alternar favorito y actualizar estado visual', () => {
    component.laboratorios = [{ id: 1, nombre: 'Laboratorio 1', esFavorito: false }];
    const favoritosService = TestBed.inject(FavoritosService);
    spyOn(favoritosService, 'alternarFavorito').and.returnValue('Agregado');

    spyOn(window, 'alert');

    component.manejarFavorito(1);

    expect(component.laboratorios[0].esFavorito).toBeTrue();
    expect(window.alert).toHaveBeenCalledWith('Agregado');
  });

  it('debe asignar laboratorioSeleccionado y mostrar modal', () => {
    const labMock: any = { id: 1, nombre: 'Laboratorio 1', descripcion: 'Desc' };
    const showSpy = jasmine.createSpy('show');
    (component as any).modalInstance = { show: showSpy };

    component.abrirModal(labMock);

    expect(component.laboratorioSeleccionado).toEqual(labMock);
    expect(showSpy).toHaveBeenCalled();
  });
});