import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Router } from '@angular/router';
import { UsuariosService, Usuario } from '../../services/usuarios.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  perfilForm!: FormGroup;
  sesion: any;
  usuario: Usuario | undefined;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private usuariosService: UsuariosService
  ) { }

  ngOnInit(): void {
    const sesionStorage = localStorage.getItem('sesion');
    if (!sesionStorage) {
      this.router.navigate(['/']);
      return;
    }

    this.sesion = JSON.parse(sesionStorage);
    this.usuariosService.getUsuarioByEmail(this.sesion.email).subscribe(user => {
      this.usuario = user;

      if (!this.usuario) return;

      this.perfilForm = this.fb.group({
        nombre: [this.usuario.nombre || '', Validators.required],
        email: [
          this.usuario.email || '',
          [
            Validators.required,
            Validators.email,
            this.emailPersonalizadoValidator()
          ]
        ],
        telefono: [this.usuario.telefono || '', [Validators.required, Validators.pattern(/^\d{9}$/)]],
        fechaNacimiento: [this.usuario.fechaNacimiento || '', [Validators.required, this.validarEdadMinima(13)]]
      });
    });
  }

  campoInvalido(campo: string): boolean {
    const control = this.perfilForm.get(campo);
    return !!control && control.invalid && control.touched;
  }

  guardarCambios(): void {
    if (this.perfilForm.invalid) {
      this.perfilForm.markAllAsTouched();
      return;
    }

    const formData = this.perfilForm.value;

    // El servicio maneja la validación de duplicados
    this.usuariosService.actualizarUsuario(formData, this.sesion.email).subscribe(exito => {
      if (exito) {
        // Si cambió el email, actualizamos la sesión local
        if (formData.email !== this.sesion.email) {
          this.sesion.email = formData.email;
          localStorage.setItem('sesion', JSON.stringify(this.sesion));
        }

        Swal.fire({
          icon: 'success',
          title: 'Actualizado',
          text: 'Datos actualizados correctamente.',
          timer: 2000,
          showConfirmButton: false
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'El correo electrónico ya está en uso por otro usuario.'
        });
      }
    });
  }

  validarEdadMinima(minEdad: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const fecha = new Date(control.value);
      const hoy = new Date();
      const edad = hoy.getFullYear() - fecha.getFullYear();
      const mes = hoy.getMonth() - fecha.getMonth();
      const dia = hoy.getDate() - fecha.getDate();

      const esMayor =
        edad > minEdad ||
        (edad === minEdad && (mes > 0 || (mes === 0 && dia >= 0)));

      return esMayor ? null : { menorEdad: true };
    };
  }

  emailPersonalizadoValidator(): ValidatorFn {
    // Regex safer for SonarQube (limits repetition)
    const regexEmail = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;

      const valido = regexEmail.test(control.value.trim());
      return valido ? null : { emailInvalido: true };
    };
  }
}