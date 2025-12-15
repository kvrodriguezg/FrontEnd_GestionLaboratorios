import { Component, OnInit } from '@angular/core';
import { LaboratoriosService, Laboratorio } from '../../services/laboratorios.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-gestion-laboratorios',
  templateUrl: './gestion-laboratorios.component.html',
  styleUrls: ['./gestion-laboratorios.component.css']
})
export class GestionLaboratoriosComponent implements OnInit {
  laboratorios: Laboratorio[] = [];
  esAdmin: boolean = false;

  formulario: Laboratorio = {
    id: 0,
    nombre: '',
    categoria: 'clinico',
    descripcion: '',
    ubicacion: '',
    capacidad: 0,
    imagen: '',
    equipamiento: [],
    estado: 'disponible'
  };

  nuevoEquipamiento: string = '';
  editando: boolean = false;

  constructor(
    private laboratoriosService: LaboratoriosService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.esAdmin = user && user.tipo === 'admin';

    this.cargarLaboratorios();
  }

  cargarLaboratorios(): void {
    this.laboratoriosService.getLaboratorios().subscribe(labs => {
      this.laboratorios = labs;
    });
  }

  guardar(): void {
    if (this.editando) {
      this.laboratoriosService.actualizarLaboratorio(this.formulario).subscribe(() => {
        this.cargarLaboratorios();
        this.cancelar();
      });
    } else {
      this.laboratoriosService.agregarLaboratorio(this.formulario).subscribe(() => {
        this.cargarLaboratorios();
        this.cancelar();
      });
    }
  }

  editar(lab: Laboratorio): void {
    this.formulario = { ...lab, equipamiento: [...lab.equipamiento] };
    this.editando = true;
  }

  eliminar(id: number): void {
    if (confirm('¿Estás seguro de eliminar este laboratorio?')) {
      this.laboratoriosService.eliminarLaboratorio(id).subscribe(() => {
        this.cargarLaboratorios();
      });
    }
  }

  cancelar(): void {
    this.editando = false;
    this.formulario = {
      id: 0,
      nombre: '',
      categoria: 'clinico',
      descripcion: '',
      ubicacion: '',
      capacidad: 0,
      imagen: '',
      equipamiento: [],
      estado: 'disponible'
    };
    this.nuevoEquipamiento = '';
  }

  agregarEquipamiento(): void {
    if (this.nuevoEquipamiento.trim()) {
      this.formulario.equipamiento.push(this.nuevoEquipamiento.trim());
      this.nuevoEquipamiento = '';
    }
  }

  eliminarEquipamiento(index: number): void {
    this.formulario.equipamiento.splice(index, 1);
  }
}