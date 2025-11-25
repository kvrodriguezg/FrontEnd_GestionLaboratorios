import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface Laboratorio {
  id: number;
  nombre: string;
  categoria: string; //'clinico', 'investigacion', 'educativo', 'industrial'
  descripcion: string;
  ubicacion: string;
  capacidad: number;
  imagen: string;
  equipamiento: string[];
  estado: 'disponible' | 'mantenimiento';
}

@Injectable({
  providedIn: 'root'
})
export class LaboratoriosService {
  private readonly STORAGE_KEY = 'laboratorios';

  private laboratoriosIniciales: Laboratorio[] = [
    {
      id: 1,
      nombre: 'Laboratorio Clínico Central',
      categoria: 'clinico',
      descripcion: 'Laboratorio equipado para análisis de sangre y muestras biológicas.',
      ubicacion: 'Edificio A, Piso 1',
      capacidad: 10,
      imagen: 'assets/img/lab_clinico.png',
      equipamiento: ['Microscopios', 'Centrífugas', 'Analizadores de sangre'],
      estado: 'disponible'
    },
    {
      id: 2,
      nombre: 'Laboratorio de Investigación Avanzada',
      categoria: 'investigacion',
      descripcion: 'Espacio dedicado a la investigación científica y desarrollo de nuevos fármacos.',
      ubicacion: 'Edificio B, Sótano',
      capacidad: 5,
      imagen: 'assets/img/lab_investigacion.png',
      equipamiento: ['Campanas de flujo laminar', 'Espectrofotómetros', 'Incubadoras'],
      estado: 'disponible'
    },
    {
      id: 3,
      nombre: 'Laboratorio de Docencia Química',
      categoria: 'educativo',
      descripcion: 'Laboratorio para prácticas de estudiantes de química general.',
      ubicacion: 'Edificio C, Piso 2',
      capacidad: 30,
      imagen: 'assets/img/lab_educativo.png',
      equipamiento: ['Mesas de trabajo', 'Mecheros Bunsen', 'Vidriería'],
      estado: 'mantenimiento'
    },
    {
      id: 4,
      nombre: 'Laboratorio Industrial de Calidad',
      categoria: 'industrial',
      descripcion: 'Control de calidad para procesos industriales.',
      ubicacion: 'Planta Principal',
      capacidad: 15,
      imagen: 'assets/img/lab_industrial.png',
      equipamiento: ['Durómetros', 'Cámaras climáticas', 'Microscopios electrónicos'],
      estado: 'disponible'
    }
  ];

  constructor() {
    this.inicializarLaboratorios();
  }

  private inicializarLaboratorios(): void {
    if (!localStorage.getItem(this.STORAGE_KEY)) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.laboratoriosIniciales));
    }
  }

  getLaboratorios(): Laboratorio[] {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
  }

  getLaboratoriosPorCategoria(categoria: string): Laboratorio[] {
    const labs = this.getLaboratorios();
    return labs.filter(lab => lab.categoria === categoria);
  }

  getLaboratorioPorId(id: number): Laboratorio | undefined {
    const labs = this.getLaboratorios();
    return labs.find(lab => lab.id === id);
  }

  agregarLaboratorio(laboratorio: Laboratorio): void {
    const labs = this.getLaboratorios();
    laboratorio.id = Date.now();
    labs.push(laboratorio);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(labs));
  }

  actualizarLaboratorio(laboratorio: Laboratorio): void {
    const labs = this.getLaboratorios();
    const index = labs.findIndex(l => l.id === laboratorio.id);
    if (index !== -1) {
      labs[index] = laboratorio;
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(labs));
    }
  }

  eliminarLaboratorio(id: number): void {
    let labs = this.getLaboratorios();
    labs = labs.filter(l => l.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(labs));
  }
}
