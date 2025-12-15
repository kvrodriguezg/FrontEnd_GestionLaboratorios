import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AdminComponent } from './admin.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';
import Swal from 'sweetalert2';

describe('AdminComponent', () => {
  let component: AdminComponent;
  let fixture: ComponentFixture<AdminComponent>;
  let usuariosServiceSpy: jasmine.SpyObj<UsuariosService>;
  let routerSpy: jasmine.SpyObj<Router>;

  const mockAdminUsuario = { email: 'admin@test.com', nombre: 'Admin', tipo: 'admin', telefono: '123456789' };
  const mockUsers = [
    mockAdminUsuario,
    { email: 'user@test.com', nombre: 'User', tipo: 'normal', telefono: '987654321' }
  ];

  beforeEach(async () => {
    const uSpy = jasmine.createSpyObj('UsuariosService', ['getUsuarios', 'actualizarUsuario', 'eliminarUsuario']);
    const rSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      declarations: [AdminComponent],
      imports: [HttpClientTestingModule, ReactiveFormsModule],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: UsuariosService, useValue: uSpy },
        { provide: Router, useValue: rSpy }
      ]
    }).compileComponents();

    spyOn(Swal, 'fire').and.callFake((config: any) => Promise.resolve({ isConfirmed: true, isDismissed: false } as any));
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminComponent);
    component = fixture.componentInstance;
    usuariosServiceSpy = TestBed.inject(UsuariosService) as jasmine.SpyObj<UsuariosService>;
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;

    usuariosServiceSpy.getUsuarios.and.returnValue(of(mockUsers));
    usuariosServiceSpy.actualizarUsuario.and.returnValue(of(true));
    usuariosServiceSpy.eliminarUsuario.and.returnValue(of(true));

    spyOn(localStorage, 'getItem').and.callFake((key: string) => {
      if (key === 'sesion') return JSON.stringify(mockAdminUsuario);
      return null;
    });

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should redirect if not admin', () => {
    const localFixture = TestBed.createComponent(AdminComponent);
    const localComponent = localFixture.componentInstance;
    (localStorage.getItem as jasmine.Spy).and.returnValue(JSON.stringify({ email: 'user@test.com', tipo: 'normal' }));

    localFixture.detectChanges();
    expect(Swal.fire).toHaveBeenCalled();
  });

  it('should load users', () => {
    expect(component.usuarios.length).toBe(2);
  });

  it('should delete user successfully', fakeAsync(() => {
    const userToDelete = mockUsers[1];
    component.eliminarUsuario(userToDelete);
    tick();

    expect(usuariosServiceSpy.eliminarUsuario).toHaveBeenCalledWith(userToDelete.email);
    expect(Swal.fire).toHaveBeenCalledWith('Eliminado!', 'El usuario ha sido eliminado.', 'success');
  }));

  it('should handle failed deletion', fakeAsync(() => {
    usuariosServiceSpy.eliminarUsuario.and.returnValue(of(false));
    const userToDelete = mockUsers[1];

    component.eliminarUsuario(userToDelete);
    tick();

    expect(usuariosServiceSpy.eliminarUsuario).toHaveBeenCalledWith(userToDelete.email);
    expect(Swal.fire).toHaveBeenCalledWith('Error', 'No se pudo eliminar el usuario.', 'error');
  }));

  it('should cancel deletion', fakeAsync(() => {
    (Swal.fire as jasmine.Spy).and.resolveTo({ isConfirmed: false });
    const userToDelete = mockUsers[1];

    component.eliminarUsuario(userToDelete);
    tick();

    expect(usuariosServiceSpy.eliminarUsuario).not.toHaveBeenCalled();
  }));

  it('should prevent deleting self', () => {
    component.eliminarUsuario(mockAdminUsuario);
    expect(Swal.fire).toHaveBeenCalledWith('Error', 'No puedes eliminar tu propio usuario.', 'error');
  });

  it('should open edit modal', () => {
    const mockModal = { show: jasmine.createSpy('show'), hide: jasmine.createSpy('hide') };
    const mockElement = document.createElement('div');
    spyOn(document, 'getElementById').and.returnValue(mockElement);

    (window as any).bootstrap = {
      Modal: jasmine.createSpy('Modal').and.returnValue(mockModal)
    };

    const userToEdit = mockUsers[1];
    component.abrirModalEditar(userToEdit, 1);
    expect(component.editForm.value.email).toBe(userToEdit.email);
    expect(mockModal.show).toHaveBeenCalled();
  });

  it('should save changes successfully', () => {
    const mockModal = { show: jasmine.createSpy('show'), hide: jasmine.createSpy('hide') };
    component.modal = mockModal;
    component.usuarioSeleccionadoIndex = 1;
    component.editForm.setValue({ nombre: 'Upd', email: 'upd@test.com', telefono: '111111111' });

    component.guardarCambios();

    expect(usuariosServiceSpy.actualizarUsuario).toHaveBeenCalled();
    expect(Swal.fire).toHaveBeenCalledWith('Actualizado', 'Usuario actualizado correctamente', 'success');
    expect(mockModal.hide).toHaveBeenCalled();
  });

  it('should handle failed update', () => {
    const mockModal = { show: jasmine.createSpy('show'), hide: jasmine.createSpy('hide') };
    component.modal = mockModal;
    component.usuarioSeleccionadoIndex = 1;
    component.editForm.setValue({ nombre: 'Upd', email: 'upd@test.com', telefono: '111111111' });

    usuariosServiceSpy.actualizarUsuario.and.returnValue(of(false));

    component.guardarCambios();

    expect(usuariosServiceSpy.actualizarUsuario).toHaveBeenCalled();
    expect(Swal.fire).toHaveBeenCalledWith('Error', 'El correo ya está en uso por otro usuario o error al actualizar', 'error');
    expect(mockModal.hide).not.toHaveBeenCalled();
  });

  it('should not save invalid form', () => {
    component.editForm.setValue({ nombre: '', email: 'invalid', telefono: '' });
    component.guardarCambios();
    expect(usuariosServiceSpy.actualizarUsuario).not.toHaveBeenCalled();
  });

  it('should handle self update special logic', () => {
    const mockModal = { show: jasmine.createSpy('show'), hide: jasmine.createSpy('hide') };
    component.modal = mockModal;
    component.usuarioSeleccionadoIndex = 0; // Admin (Self)
    component.editForm.setValue({ nombre: 'AdminUpd', email: 'admin@test.com', telefono: '123123123' });

    component.guardarCambios();

    expect(localStorage.getItem).toHaveBeenCalledWith('sesion');
  });
});
