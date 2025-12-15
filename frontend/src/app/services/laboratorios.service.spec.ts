import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LaboratoriosService, Laboratorio } from './laboratorios.service';

describe('LaboratoriosService', () => {
  let service: LaboratoriosService;
  let httpMock: HttpTestingController;

  const mockLab: Laboratorio = {
    id: 1,
    nombre: 'Lab 1',
    categoria: 'clinico',
    descripcion: 'Desc',
    ubicacion: 'Loc',
    capacidad: 10,
    imagen: 'img.png',
    equipamiento: [],
    estado: 'disponible'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [LaboratoriosService]
    });
    service = TestBed.inject(LaboratoriosService);
    httpMock = TestBed.inject(HttpTestingController);
    spyOn(console, 'error').and.callFake(() => { });
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should handle error on getLaboratorios', () => {
    service.getLaboratorios().subscribe(labs => {
      expect(labs).toEqual([]);
    });
    httpMock.expectOne(service['apiUrl'] as string).flush('Error', { status: 500, statusText: 'Error' });
  });

  it('should handle error on getLaboratoriosPorCategoria', () => {
    service.getLaboratoriosPorCategoria('clinico').subscribe(labs => {
      expect(labs).toEqual([]);
    });
    httpMock.expectOne(`${service['apiUrl']}/buscar?tipo=clinico`).flush('Error', { status: 500, statusText: 'Error' });
  });

  it('should handle error on getLaboratorioPorId', () => {
    service.getLaboratorioPorId(1).subscribe(lab => {
      expect(lab).toBeUndefined();
    });
    httpMock.expectOne(`${service['apiUrl']}/1`).flush('Error', { status: 404, statusText: 'Not Found' });
  });

  it('should handle defaults when mapping backend to frontend', () => {
    const partialLab = { id: 1, nombre: 'A', capacidad: 5, tipoAnalisis: 'unknown', estado: 'OTRO' };
    service.getLaboratorioPorId(1).subscribe(lab => {
      expect(lab?.descripcion).toContain('no disponible');
      expect(lab?.ubicacion).toContain('no disponible');
      expect(lab?.imagen).toContain('lab_clinico.png');
      expect(lab?.estado).toBe('mantenimiento'); // Default fallback for != ACTIVO
    });
    httpMock.expectOne(`${service['apiUrl']}/1`).flush(partialLab);
  });

  it('should handle error on agregarLaboratorio', () => {
    service.agregarLaboratorio(mockLab).subscribe(lab => {
      expect(lab).toBeUndefined();
    });
    httpMock.expectOne(service['apiUrl'] as string).flush('Error', { status: 500, statusText: 'Error' });
  });

  it('should handle error on actualizarLaboratorio', () => {
    service.actualizarLaboratorio(mockLab).subscribe(lab => {
      expect(lab).toBeUndefined();
    });
    httpMock.expectOne(`${service['apiUrl']}/1`).flush('Error', { status: 500, statusText: 'Error' });
  });

  it('should handle error on eliminarLaboratorio', () => {
    service.eliminarLaboratorio(1).subscribe();
    httpMock.expectOne(`${service['apiUrl']}/1`).flush('Error', { status: 500, statusText: 'Error' });
  });

  it('should map frontend to backend correctly', () => {
    // We can check the request body of an add/update
    service.agregarLaboratorio(mockLab).subscribe();
    const req = httpMock.expectOne(service['apiUrl'] as string);
    expect(req.request.body.estado).toBe('ACTIVO');
    expect(req.request.body.tipoAnalisis).toBe('clinico');
    req.flush({});
  });

  it('should map frontend to backend correctly (INACTIVO)', () => {
    const inactivoLab = { ...mockLab, estado: 'mantenimiento' as const };
    service.agregarLaboratorio(inactivoLab).subscribe();
    const req = httpMock.expectOne(service['apiUrl'] as string);
    expect(req.request.body.estado).toBe('INACTIVO');
    req.flush({});
  });
});
