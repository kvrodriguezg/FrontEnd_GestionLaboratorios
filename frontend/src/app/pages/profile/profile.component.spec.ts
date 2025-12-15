import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileComponent } from './profile.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { of } from 'rxjs';
import Swal from 'sweetalert2';

describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;
  let routerSpy: jasmine.SpyObj<Router>;
  let usuariosServiceSpy: jasmine.SpyObj<UsuariosService>;

  const mockUser = {
    email: 'test@ejemplo.com',
    nombre: 'Test Usuario',
    telefono: '123456789',
    fechaNacimiento: '2000-01-01',
    password: '123',
    tipo: 'user'
  };

  const sesionMock = { email: 'test@ejemplo.com' };

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    usuariosServiceSpy = jasmine.createSpyObj('UsuariosService', ['getUsuarioByEmail', 'actualizarUsuario']);

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [ProfileComponent],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: UsuariosService, useValue: usuariosServiceSpy }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    spyOn(localStorage, 'getItem').and.callFake((key: string) => {
      if (key === 'sesion') return JSON.stringify(sesionMock);
      return null;
    });

    spyOn(localStorage, 'setItem');
    spyOn(Swal, 'fire');
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
    usuariosServiceSpy.getUsuarioByEmail.and.returnValue(of(mockUser));
    usuariosServiceSpy.actualizarUsuario.and.returnValue(of(true));
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should redirect if no session', () => {
    (localStorage.getItem as jasmine.Spy).and.returnValue(null);
    component.ngOnInit();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should initialize the form with logged user data', () => {
    expect(component.perfilForm).toBeTruthy();
    expect(component.perfilForm.value.nombre).toBe(mockUser.nombre);
    expect(component.perfilForm.value.email).toBe(mockUser.email);
  });

  it('should handle user not found gracefully', () => {
    usuariosServiceSpy.getUsuarioByEmail.and.returnValue(of(undefined));
    component.ngOnInit();
    expect(component.usuario).toBeUndefined();
  });

  it('should mark form as invalid if nombre is empty', () => {
    component.perfilForm.get('nombre')?.setValue('');
    expect(component.perfilForm.invalid).toBeTrue();
  });

  it('should validate custom email validator', () => {
    const control = new FormControl('');
    const validator = component.emailPersonalizadoValidator();

    expect(validator(control)).toBeNull(); // Empty valid? Code says: if (!control.value) return null;

    control.setValue('invalid-email');
    expect(validator(control)).toEqual({ emailInvalido: true });

    control.setValue('valid@email.com');
    expect(validator(control)).toBeNull();
  });

  it('should validate minimum age', () => {
    const validator = component.validarEdadMinima(13);
    const today = new Date();

    // Born today (0 years old) -> Invalid
    const tooYoung = new Date().toISOString();
    expect(validator(new FormControl(tooYoung))).toEqual({ menorEdad: true });

    // Born 20 years ago -> Valid
    const oldEnough = new Date(today.getFullYear() - 20, 0, 1).toISOString();
    expect(validator(new FormControl(oldEnough))).toBeNull();

    // Exact age (logic test)
    // Code: edad > min || (edad===min && (mes>0 || mes==0 && dia>=0))
    // If born exactly 13 years ago today.
    const exact = new Date(today.getFullYear() - 13, today.getMonth(), today.getDate()).toISOString().split('T')[0];
    expect(validator(new FormControl(exact))).toBeNull();
  });

  it('should identify invalid touched fields', () => {
    const control = component.perfilForm.get('nombre');
    control?.setValue('');
    control?.markAsTouched();

    expect(component.campoInvalido('nombre')).toBeTrue();

    control?.setValue('Valid Name');
    expect(component.campoInvalido('nombre')).toBeFalse();

    // Non existent control
    expect(component.campoInvalido('fake')).toBeFalse();
  });

  it('should not save invalid form', () => {
    component.perfilForm.get('nombre')?.setValue('');
    component.guardarCambios();
    expect(usuariosServiceSpy.actualizarUsuario).not.toHaveBeenCalled();
  });

  it('should save and update session if email changed', () => {
    const newEmail = 'new@test.com';
    component.perfilForm.setValue({
      nombre: 'New Name',
      email: newEmail,
      telefono: '987654321',
      fechaNacimiento: '1990-01-01'
    });

    component.guardarCambios();

    expect(usuariosServiceSpy.actualizarUsuario).toHaveBeenCalled();
    expect(component.sesion.email).toBe(newEmail);
    expect(localStorage.setItem).toHaveBeenCalledWith('sesion', JSON.stringify(component.sesion));
    expect(Swal.fire).toHaveBeenCalledWith(jasmine.objectContaining({ title: 'Actualizado' }));
  });

  it('should save keeping same email', () => {
    component.perfilForm.patchValue({ nombre: 'Just Name Change' });

    component.guardarCambios();

    expect(usuariosServiceSpy.actualizarUsuario).toHaveBeenCalled();
    // Should not have updated session storage email if it didn't change (mock logic in test setup kept it same)
    // Verify session email remains
    expect(component.sesion.email).toBe(mockUser.email);
  });

  it('should handle save error', () => {
    usuariosServiceSpy.actualizarUsuario.and.returnValue(of(false));
    component.perfilForm.patchValue({ nombre: 'Valid' });

    component.guardarCambios();

    expect(Swal.fire).toHaveBeenCalledWith(jasmine.objectContaining({ title: 'Error' }));
  });
});
