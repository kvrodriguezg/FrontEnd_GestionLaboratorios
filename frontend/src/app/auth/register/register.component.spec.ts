import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegisterComponent } from './register.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let usuariosServiceSpy: jasmine.SpyObj<UsuariosService>;
  let routerSpy: jasmine.SpyObj<Router>;

  // Helper to generate a valid RUT string that passes component validation
  const generateValidRut = (): string => {
    const cuerpo = '30686957'; // arbitrary 8 digits
    let suma = 0;
    let multiplo = 2;
    for (let i = cuerpo.length - 1; i >= 0; i--) {
      suma += parseInt(cuerpo.charAt(i), 10) * multiplo;
      multiplo = multiplo === 7 ? 2 : multiplo + 1;
    }
    const resultado = 11 - (suma % 11);
    const dv = resultado === 11 ? '0' : resultado === 10 ? 'K' : resultado.toString();
    return `${cuerpo}-${dv}`;
  };

  beforeEach(() => {
    const uSpy = jasmine.createSpyObj('UsuariosService', ['agregarUsuario']);
    const rSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      declarations: [RegisterComponent],
      imports: [HttpClientTestingModule, ReactiveFormsModule],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: UsuariosService, useValue: uSpy },
        { provide: Router, useValue: rSpy }
      ]
    });
    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    usuariosServiceSpy = TestBed.inject(UsuariosService) as jasmine.SpyObj<UsuariosService>;
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should invalidate form initially', () => {
    expect(component.registerForm.valid).toBeFalsy();
  });

  it('should validate passwords match', () => {
    component.registerForm.controls['password'].setValue('Pass123!');
    component.registerForm.controls['confirmPassword'].setValue('Pass123!');
    component.registerForm.updateValueAndValidity();
    expect(component.registerForm.errors?.['noCoincide']).toBeUndefined();

    component.registerForm.controls['confirmPassword'].setValue('Different!');
    component.registerForm.updateValueAndValidity();
    expect(component.registerForm.errors?.['noCoincide']).toBeTruthy();
  });

  it('should validate RUT length and format', () => {
    const rutControl = component.registerForm.controls['rut'];

    rutControl.setValue('123'); // Too short
    expect(rutControl.errors?.['rutInvalido']).toBeTruthy();

    const validRut = generateValidRut();
    rutControl.setValue(validRut);
    expect(rutControl.errors).toBeNull();
  });

  it('should validate age', () => {
    const ageControl = component.registerForm.controls['fechaNacimiento'];
    const today = new Date();

    // Valid (>13)
    const oldDate = new Date(today.getFullYear() - 20, today.getMonth(), today.getDate()).toISOString().split('T')[0];
    ageControl.setValue(oldDate);
    expect(ageControl.errors).toBeNull();

    // Invalid (<13)
    const youngDate = new Date(today.getFullYear() - 10, today.getMonth(), today.getDate()).toISOString().split('T')[0];
    ageControl.setValue(youngDate);
    expect(ageControl.errors?.['edadInvalida']).toBeTruthy();

    // Edge case: Exactly 13 today (should fail or pass depending on implementation logic: >13 condition)
    const exact13Date = new Date(today.getFullYear() - 13, today.getMonth(), today.getDate()).toISOString().split('T')[0];
    ageControl.setValue(exact13Date);
    expect(ageControl.errors).toBeNull();

    // 13 but tomorrow is birthday
    const futureBday13 = new Date(today.getFullYear() - 13, today.getMonth(), today.getDate() + 1).toISOString().split('T')[0];
    ageControl.setValue(futureBday13);
    expect(ageControl.errors?.['edadInvalida']).toBeTruthy();
  });

  it('should submit valid form successfully', () => {
    spyOn(window, 'alert');
    component.registerForm.controls['nombre'].setValue('Test User');
    component.registerForm.controls['email'].setValue('test@example.com');
    component.registerForm.controls['telefono'].setValue('123456789');
    component.registerForm.controls['password'].setValue('Password123!');
    component.registerForm.controls['confirmPassword'].setValue('Password123!');

    const today = new Date();
    const oldDate = new Date(today.getFullYear() - 20, today.getMonth(), today.getDate()).toISOString().split('T')[0];
    component.registerForm.controls['fechaNacimiento'].setValue(oldDate);

    // Use generated valid RUT
    component.registerForm.controls['rut'].setValue(generateValidRut());

    expect(component.registerForm.valid).toBeTruthy();

    usuariosServiceSpy.agregarUsuario.and.returnValue(of(true));

    component.onSubmit();

    expect(usuariosServiceSpy.agregarUsuario).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
    expect(window.alert).toHaveBeenCalledWith('¡Usuario registrado con éxito!');
  });

  it('should handle failed registration (email exists)', () => {
    spyOn(window, 'alert');
    component.registerForm.controls['nombre'].setValue('Test User');
    component.registerForm.controls['email'].setValue('exists@example.com');
    component.registerForm.controls['telefono'].setValue('123456789');
    component.registerForm.controls['password'].setValue('Password123!');
    component.registerForm.controls['confirmPassword'].setValue('Password123!');

    const today = new Date();
    const oldDate = new Date(today.getFullYear() - 20, today.getMonth(), today.getDate()).toISOString().split('T')[0];
    component.registerForm.controls['fechaNacimiento'].setValue(oldDate);

    // Use generated valid RUT
    component.registerForm.controls['rut'].setValue(generateValidRut());

    usuariosServiceSpy.agregarUsuario.and.returnValue(of(false));

    component.onSubmit();

    expect(usuariosServiceSpy.agregarUsuario).toHaveBeenCalled();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
    expect(window.alert).toHaveBeenCalledWith('Error al registrar. El correo ya podría estar en uso.');
  });

  it('should not submit invalid form', () => {
    component.onSubmit();
    expect(usuariosServiceSpy.agregarUsuario).not.toHaveBeenCalled();
  });
});
