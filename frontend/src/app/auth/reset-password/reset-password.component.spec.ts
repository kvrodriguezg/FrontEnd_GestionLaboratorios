import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResetPasswordComponent } from './reset-password.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

describe('ResetPasswordComponent', () => {
  let component: ResetPasswordComponent;
  let fixture: ComponentFixture<ResetPasswordComponent>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    const rSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      declarations: [ResetPasswordComponent],
      imports: [ReactiveFormsModule],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: Router, useValue: rSpy }
      ]
    });

    fixture = TestBed.createComponent(ResetPasswordComponent);
    component = fixture.componentInstance;
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;

    // Mock localStorage
    const store: { [key: string]: string } = {
      'usuarios': JSON.stringify([
        { email: 'test@example.com', password: 'OldPassword1!' }
      ])
    };
    spyOn(localStorage, 'getItem').and.callFake((key: string) => store[key] || null);
    spyOn(localStorage, 'setItem').and.callFake((key: string, value: string) => {
      store[key] = value;
    });

    spyOn(window, 'alert');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should submit invalid form', () => {
    component.onSubmit();
    expect(component.submitted).toBeTrue();
    expect(localStorage.getItem).not.toHaveBeenCalled();
  });

  it('should confirmPasswordInvalid be true when submitted and mismatch', () => {
    component.resetForm.get('newPassword')?.setValue('Pass1');
    component.resetForm.get('confirmPassword')?.setValue('Pass2');
    component.submitted = true;
    expect(component.confirmPasswordInvalid).toBeTrue();
  });

  it('should confirmPasswordInvalid be true when field is invalid', () => {
    // Required field is empty
    expect(component.confirmPasswordInvalid).toBeTrue();
  });

  it('should confirmPasswordInvalid be false when valid', () => {
    component.resetForm.get('newPassword')?.setValue('Valid123!');
    component.resetForm.get('confirmPassword')?.setValue('Valid123!');
    expect(component.confirmPasswordInvalid).toBeFalse();
  });

  it('should submit successfully if user exists', () => {
    component.resetForm.get('email')?.setValue('test@example.com');
    component.resetForm.get('newPassword')?.setValue('NewPassword1!');
    component.resetForm.get('confirmPassword')?.setValue('NewPassword1!');

    component.onSubmit();

    expect(localStorage.setItem).toHaveBeenCalled();
    expect(window.alert).toHaveBeenCalledWith('Contraseña actualizada exitosamente');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should alert if user does not exist', () => {
    component.resetForm.get('email')?.setValue('nonexistent@example.com');
    component.resetForm.get('newPassword')?.setValue('NewPassword1!');
    component.resetForm.get('confirmPassword')?.setValue('NewPassword1!');

    component.onSubmit();

    expect(window.alert).toHaveBeenCalledWith('No se encontró un usuario con ese correo.');
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('should handle empty localstorage gracefully', () => {
    (localStorage.getItem as jasmine.Spy).and.returnValue(null); // Return null to simulate no users
    component.resetForm.get('email')?.setValue('test@example.com');
    component.resetForm.get('newPassword')?.setValue('NewPassword1!');
    component.resetForm.get('confirmPassword')?.setValue('NewPassword1!');

    component.onSubmit();

    expect(window.alert).toHaveBeenCalledWith('No se encontró un usuario con ese correo.');
  });
});
