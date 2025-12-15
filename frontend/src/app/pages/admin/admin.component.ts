import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UsuariosService, Usuario } from '../../services/usuarios.service';
import Swal from 'sweetalert2';

declare var bootstrap: any;

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  usuarios: Usuario[] = [];
  sesion: any = null;
  editForm!: FormGroup;
  usuarioSeleccionadoIndex: number = -1;
  modal: any;

  constructor(
    private router: Router,
    private usuariosService: UsuariosService,
    private fb: FormBuilder
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.sesion = JSON.parse(localStorage.getItem('sesion') || 'null');
    if (!this.sesion || this.sesion.tipo !== 'admin') {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'Solo para administradores.'
      }).then(() => {
        this.router.navigate(['/']);
      });
      return;
    }

    this.cargarUsuarios();
  }

  private initForm(): void {
    this.editForm = this.fb.group({
      nombre: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', [Validators.required, Validators.pattern(/^[0-9]{9}$/)]]
    });
  }

  cargarUsuarios(): void {
    this.usuariosService.getUsuarios().subscribe(users => {
      this.usuarios = users;
    });
  }

  abrirModalEditar(usuario: Usuario, index: number): void {
    this.usuarioSeleccionadoIndex = index;
    this.editForm.patchValue({
      nombre: usuario.nombre,
      email: usuario.email,
      telefono: usuario.telefono
    });

    const modalElement = document.getElementById('editUserModal');
    if (modalElement) {
      this.modal = new bootstrap.Modal(modalElement);
      this.modal.show();
    }
  }

  guardarCambios(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const nuevoUsuarioData = this.editForm.value;
    const usuarioOriginal = this.usuarios[this.usuarioSeleccionadoIndex];

    this.usuariosService.actualizarUsuario(nuevoUsuarioData, usuarioOriginal.email).subscribe(exito => {
      if (exito) {
        if (usuarioOriginal.email === this.sesion.email) {
          this.sesion.email = nuevoUsuarioData.email;
          localStorage.setItem('sesion', JSON.stringify(this.sesion));
        }

        Swal.fire('Actualizado', 'Usuario actualizado correctamente', 'success');
        this.cargarUsuarios();
        this.modal.hide();
      } else {
        Swal.fire('Error', 'El correo ya está en uso por otro usuario o error al actualizar', 'error');
      }
    });
  }

  eliminarUsuario(usuario: Usuario): void {
    if (usuario.email === this.sesion.email) {
      Swal.fire('Error', 'No puedes eliminar tu propio usuario.', 'error');
      return;
    }

    Swal.fire({
      title: '¿Estás seguro?',
      text: "No podrás revertir esto",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminarlo'
    }).then((result) => {
      if (result.isConfirmed) {
        this.usuariosService.eliminarUsuario(usuario.email).subscribe(exito => {
          if (exito) {
            Swal.fire('Eliminado!', 'El usuario ha sido eliminado.', 'success');
            this.cargarUsuarios();
          } else {
            Swal.fire('Error', 'No se pudo eliminar el usuario.', 'error');
          }
        });
      }
    });
  }
}
