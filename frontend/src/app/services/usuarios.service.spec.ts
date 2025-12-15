import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UsuariosService, Usuario } from './usuarios.service';

describe('UsuariosService', () => {
  let service: UsuariosService;
  let httpMock: HttpTestingController;

  const mockUsers = [
    { id: 1, nombre: 'Juan', email: 'juan@test.com', rol: 'admin' },
    { id: 2, nombre: 'Maria', email: 'maria@test.com', rol: 'user' }
  ];

  const newUser: Usuario = {
    nombre: 'Nuevo',
    email: 'nuevo@test.com',
    tipo: 'user',
    telefono: '123456789',
    rut: '12.345.678-0',
    fechaNacimiento: '1990-01-01',
    password: 'password123'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UsuariosService]
    });
    service = TestBed.inject(UsuariosService);
    httpMock = TestBed.inject(HttpTestingController);
    spyOn(console, 'error').and.callFake(() => { });
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getUsuarios should return users and map fields', () => {
    service.getUsuarios().subscribe(users => {
      expect(users.length).toBe(2);
      expect(users[0].nombre).toBe('Juan');
      expect(users[0].tipo).toBe('admin');
    });

    const req = httpMock.expectOne(service['apiUrl']);
    expect(req.request.method).toBe('GET');
    req.flush(mockUsers);
  });

  it('getUsuarios should handle error and return empty array', () => {
    service.getUsuarios().subscribe(users => {
      expect(users).toEqual([]);
    });

    const req = httpMock.expectOne(service['apiUrl']);
    req.flush('Error', { status: 500, statusText: 'Server Error' });
  });

  it('getUsuarioByEmail should find user', () => {
    service.getUsuarioByEmail('juan@test.com').subscribe(user => {
      expect(user).toBeTruthy();
      expect(user?.email).toBe('juan@test.com');
    });

    const req = httpMock.expectOne(service['apiUrl']);
    req.flush(mockUsers);
  });

  it('agregarUsuario should fail if email exists', () => {
    service.agregarUsuario({ ...newUser, email: 'juan@test.com' }).subscribe(res => {
      expect(res).toBeFalse();
    });

    const req = httpMock.expectOne(service['apiUrl']);
    req.flush(mockUsers); // Returns list containing Juan, so email exists
  });

  it('agregarUsuario should success if email is new', () => {
    service.agregarUsuario(newUser).subscribe(res => {
      expect(res).toBeTrue();
    });

    const reqGet = httpMock.expectOne(service['apiUrl']);
    reqGet.flush(mockUsers); // Email 'nuevo@test.com' not in mockUsers

    const reqPost = httpMock.expectOne(service['apiUrl']);
    expect(reqPost.request.method).toBe('POST');
    reqPost.flush({});
  });

  it('agregarUsuario should handle post error', () => {
    service.agregarUsuario(newUser).subscribe(res => {
      expect(res).toBeFalse();
    });

    const reqGet = httpMock.expectOne(service['apiUrl']);
    reqGet.flush(mockUsers);

    const reqPost = httpMock.expectOne(service['apiUrl']);
    reqPost.flush('Error', { status: 500, statusText: 'Error' });
  });

  it('actualizarUsuario should return false if user not found (by email)', () => {
    // getUsuarioByEmail -> getUsuarios
    service.actualizarUsuario(newUser, 'missing@test.com').subscribe(res => {
      expect(res).toBeFalse();
    });

    const req = httpMock.expectOne(service['apiUrl']);
    req.flush(mockUsers);
  });

  it('actualizarUsuario should return false if changing to existing email', () => {
    // Current user: Juan (id 1, juan@test.com). Trying to change email to maria@test.com
    const updateInfo = { ...newUser, email: 'maria@test.com' };

    service.actualizarUsuario(updateInfo, 'juan@test.com').subscribe(res => {
      expect(res).toBeFalse();
    });

    // 1. getUsuarioByEmail('juan@test.com') calls getUsuarios
    const req1 = httpMock.expectOne(service['apiUrl']);
    req1.flush(mockUsers);

    // 2. emailExists('maria@test.com') calls getUsuarios
    const req2 = httpMock.expectOne(service['apiUrl']);
    req2.flush(mockUsers);
  });

  it('actualizarUsuario should update successfully (different email, not taken)', () => {
    const updateInfo = { ...newUser, email: 'brandnew@test.com' };

    service.actualizarUsuario(updateInfo, 'juan@test.com').subscribe(res => {
      expect(res).toBeTrue();
    });

    // 1. getUsuarioByEmail calls getUsuarios
    const req1 = httpMock.expectOne(service['apiUrl']);
    req1.flush(mockUsers);

    // 2. emailExists('brandnew@test.com') calls getUsuarios
    const req2 = httpMock.expectOne(service['apiUrl']);
    req2.flush(mockUsers);

    // 3. performUpdate calls PUT
    const reqPut = httpMock.expectOne(`${service['apiUrl']}/1`);
    expect(reqPut.request.method).toBe('PUT');
    reqPut.flush({});
  });

  it('actualizarUsuario should update successfully (same email)', () => {
    const updateInfo = { ...newUser, email: 'juan@test.com' };

    service.actualizarUsuario(updateInfo, 'juan@test.com').subscribe(res => {
      expect(res).toBeTrue();
    });

    // 1. getUsuarioByEmail calls getUsuarios
    const req1 = httpMock.expectOne(service['apiUrl']);
    req1.flush(mockUsers);

    // No email check needed

    // 2. performUpdate calls PUT
    const reqPut = httpMock.expectOne(`${service['apiUrl']}/1`);
    expect(reqPut.request.method).toBe('PUT');
    reqPut.flush({});
  });

  it('actualizarUsuario should handle PUT error', () => {
    const updateInfo = { ...newUser, email: 'juan@test.com' };

    service.actualizarUsuario(updateInfo, 'juan@test.com').subscribe(res => {
      expect(res).toBeFalse();
    });

    const req1 = httpMock.expectOne(service['apiUrl']);
    req1.flush(mockUsers);

    const reqPut = httpMock.expectOne(`${service['apiUrl']}/1`);
    reqPut.flush('Error', { status: 500, statusText: 'Error' });
  });

  it('eliminarUsuario should return false if user not found', () => {
    service.eliminarUsuario('missing@test.com').subscribe(res => {
      expect(res).toBeFalse();
    });

    const req = httpMock.expectOne(service['apiUrl']);
    req.flush(mockUsers);
  });

  it('eliminarUsuario should delete successfully', () => {
    service.eliminarUsuario('juan@test.com').subscribe(res => {
      expect(res).toBeTrue();
    });

    const req1 = httpMock.expectOne(service['apiUrl']);
    req1.flush(mockUsers);

    const reqDel = httpMock.expectOne(`${service['apiUrl']}/1`);
    expect(reqDel.request.method).toBe('DELETE');
    reqDel.flush({});
  });

  it('eliminarUsuario should handle DELETE error', () => {
    service.eliminarUsuario('juan@test.com').subscribe(res => {
      expect(res).toBeFalse();
    });

    const req1 = httpMock.expectOne(service['apiUrl']);
    req1.flush(mockUsers);

    const reqDel = httpMock.expectOne(`${service['apiUrl']}/1`);
    reqDel.flush('Error', { status: 500, statusText: 'Error' });
  });

  it('login should return user on success', () => {
    const mockBackendUser = { id: 1, nombre: 'Juan', email: 'juan@test.com', rol: 'admin', password: 'pass' };

    service.login('juan@test.com', 'pass').subscribe(user => {
      expect(user).toBeTruthy();
      expect(user?.email).toBe('juan@test.com');
      expect(user?.tipo).toBe('admin');
    });

    const req = httpMock.expectOne(`${service['apiUrl']}/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'juan@test.com', password: 'pass' });
    req.flush(mockBackendUser);
  });

  it('login should return null on failure', () => {
    service.login('juan@test.com', 'wrong').subscribe(user => {
      expect(user).toBeNull();
    });

    const req = httpMock.expectOne(`${service['apiUrl']}/login`);
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
  });
});
