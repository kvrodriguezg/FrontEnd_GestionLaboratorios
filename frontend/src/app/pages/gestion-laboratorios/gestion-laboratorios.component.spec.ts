import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { GestionLaboratoriosComponent } from './gestion-laboratorios.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LaboratoriosService } from '../../services/laboratorios.service';
import { AuthService } from '../../services/auth.service';
import { of } from 'rxjs';

describe('GestionLaboratoriosComponent', () => {
  let component: GestionLaboratoriosComponent;
  let fixture: ComponentFixture<GestionLaboratoriosComponent>;
  let laboratoriosServiceSpy: jasmine.SpyObj<LaboratoriosService>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  const mockLabs: any[] = [
    { id: 1, nombre: 'Lab 1', equipamiento: ['Microscope'] }
  ];

  beforeEach(async () => {
    const labSpy = jasmine.createSpyObj('LaboratoriosService', ['getLaboratorios', 'agregarLaboratorio', 'actualizarLaboratorio', 'eliminarLaboratorio']);
    const authSpy = jasmine.createSpyObj('AuthService', ['getCurrentUser']);

    await TestBed.configureTestingModule({
      declarations: [GestionLaboratoriosComponent],
      imports: [HttpClientTestingModule, FormsModule],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: LaboratoriosService, useValue: labSpy },
        { provide: AuthService, useValue: authSpy }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GestionLaboratoriosComponent);
    component = fixture.componentInstance;
    laboratoriosServiceSpy = TestBed.inject(LaboratoriosService) as jasmine.SpyObj<LaboratoriosService>;
    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;

    laboratoriosServiceSpy.getLaboratorios.and.returnValue(of(mockLabs));
    laboratoriosServiceSpy.agregarLaboratorio.and.returnValue(of(mockLabs[0]));
    laboratoriosServiceSpy.actualizarLaboratorio.and.returnValue(of(mockLabs[0]));
    laboratoriosServiceSpy.eliminarLaboratorio.and.returnValue(of(void 0));

    authServiceSpy.getCurrentUser.and.returnValue({ email: 'admin@test.com', tipo: 'admin' });

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load laboratorios on init', () => {
    expect(component.laboratorios.length).toBe(1);
    expect(laboratoriosServiceSpy.getLaboratorios).toHaveBeenCalled();
  });

  it('should identify admin user', () => {
    expect(component.esAdmin).toBeTrue();
  });

  it('should add equipment', () => {
    component.nuevoEquipamiento = 'Test Equip';
    component.agregarEquipamiento();
    expect(component.formulario.equipamiento).toContain('Test Equip');
    expect(component.nuevoEquipamiento).toBe('');
  });

  it('should remove equipment', () => {
    component.formulario.equipamiento = ['Item 1', 'Item 2'];
    component.eliminarEquipamiento(0);
    expect(component.formulario.equipamiento.length).toBe(1);
    expect(component.formulario.equipamiento[0]).toBe('Item 2');
  });

  it('should load lab into form for editing', () => {
    const labToEdit = mockLabs[0];
    component.editar(labToEdit);
    expect(component.editando).toBeTrue();
    expect(component.formulario.nombre).toBe(labToEdit.nombre);
  });

  it('should cancel editing', () => {
    component.editando = true;
    component.cancelar();
    expect(component.editando).toBeFalse();
    expect(component.formulario.id).toBe(0);
  });

  it('should save new lab', () => {
    component.editando = false;
    component.guardar();
    expect(laboratoriosServiceSpy.agregarLaboratorio).toHaveBeenCalled();
  });

  it('should update existing lab', () => {
    component.editando = true;
    component.formulario.id = 1;
    component.guardar();
    expect(laboratoriosServiceSpy.actualizarLaboratorio).toHaveBeenCalled();
  });

  it('should delete lab if confirmed', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    component.eliminar(1);
    expect(laboratoriosServiceSpy.eliminarLaboratorio).toHaveBeenCalledWith(1);
  });

  it('should not delete lab if not confirmed', () => {
    spyOn(window, 'confirm').and.returnValue(false);
    component.eliminar(1);
    expect(laboratoriosServiceSpy.eliminarLaboratorio).not.toHaveBeenCalled();
  });
});
