import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { UsuariosService } from './usuarios.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('AuthService', () => {
  let service: AuthService;
  let usuariosServiceSpy: jasmine.SpyObj<UsuariosService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    const uSpy = jasmine.createSpyObj('UsuariosService', ['login']);
    const rSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: UsuariosService, useValue: uSpy },
        { provide: Router, useValue: rSpy }
      ]
    });
    service = TestBed.inject(AuthService);
    usuariosServiceSpy = TestBed.inject(UsuariosService) as jasmine.SpyObj<UsuariosService>;
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should validate email format', () => {
    service.login('invalid', 'pass').subscribe(res => {
      expect(res).toBeFalse();
      expect(usuariosServiceSpy.login).not.toHaveBeenCalled();
    });
  });

  it('should login successfully with correct credentials', () => {
    const mockUser = { email: 'test@test.com', password: 'password', tipo: 'normal', nombre: 'Test', telefono: '123' };
    usuariosServiceSpy.login.and.returnValue(of(mockUser as any));
    spyOn(localStorage, 'setItem');

    service.login('test@test.com', 'password').subscribe(res => {
      expect(res).toBeTrue();
      expect(localStorage.setItem).toHaveBeenCalled();
    });
  });

  it('should fail login with incorrect credentials (service returns null)', () => {
    usuariosServiceSpy.login.and.returnValue(of(null));
    spyOn(localStorage, 'setItem');

    service.login('test@test.com', 'wrong').subscribe(res => {
      expect(res).toBeFalse();
      expect(localStorage.setItem).not.toHaveBeenCalled();
    });
  });

  it('should get current user from storage', () => {
    spyOn(localStorage, 'getItem').and.returnValue(JSON.stringify({ email: 'stored' }));
    const user = service.getCurrentUser();
    expect(user.email).toBe('stored');
  });

  it('should return null if no user in storage', () => {
    spyOn(localStorage, 'getItem').and.returnValue(null);
    const user = service.getCurrentUser();
    expect(user).toBeNull();
  });

  it('should logout', () => {
    spyOn(localStorage, 'removeItem');
    service.logout();
    expect(localStorage.removeItem).toHaveBeenCalledWith('sesion');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });
});
