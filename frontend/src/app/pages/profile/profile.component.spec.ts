import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileComponent } from './profile.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;
  let routerSpy = { navigate: jasmine.createSpy('navigate') };

  const sesionMock = { email: 'test@ejemplo.com' };
  const usuariosMock = [
    {
      email: 'test@ejemplo.com',
      nombre: 'Test Usuario',
      rut: '12345678-9',
      telefono: '123456789',
      fechaNacimiento: '2000-01-01'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [ProfileComponent],
      providers: [{ provide: Router, useValue: routerSpy }],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    spyOn(localStorage, 'getItem').and.callFake((key: string) => {
      if (key === 'sesion') return JSON.stringify(sesionMock);
      if (key === 'usuarios') return JSON.stringify(usuariosMock);
      return null;
    });

    spyOn(localStorage, 'setItem').and.callFake(() => { });

    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form with logged user data', () => {
    const form = component.perfilForm;
    expect(form.get('nombre')?.value).toBe('Test Usuario');
    expect(form.get('email')?.value).toBe('test@ejemplo.com');
    expect(form.get('telefono')?.value).toBe('123456789');
    expect(form.get('fechaNacimiento')?.value).toBe('2000-01-01');
  });

  it('should mark form as invalid if nombre is empty', () => {
    component.perfilForm.get('nombre')?.setValue('');
    expect(component.perfilForm.invalid).toBeTrue();
  });

  it('should save changes and update localStorage', () => {
    spyOn(window, 'alert');

    component.perfilForm.get('nombre')?.setValue('Nuevo Nombre');

    component.guardarCambios();

    expect(localStorage.setItem).toHaveBeenCalledWith(
      'usuarios',
      jasmine.any(String)
    );
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'sesion',
      jasmine.any(String)
    );

    expect(window.alert).toHaveBeenCalledWith('Datos actualizados correctamente.');
  });
  it('should not save changes if the form is invalid', () => {
    spyOn(window, 'alert');

    component.perfilForm.get('nombre')?.setValue('');

    component.guardarCambios();

    expect(localStorage.setItem).not.toHaveBeenCalled();
    expect(window.alert).not.toHaveBeenCalled();
  });
});
