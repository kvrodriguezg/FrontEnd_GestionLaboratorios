import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Modal } from 'bootstrap';
import { FavoritosService } from 'src/app/services/favoritos.service';
import { LaboratoriosService, Laboratorio } from 'src/app/services/laboratorios.service';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.component.html',
  styleUrls: ['./favorites.component.css']
})
export class FavoritesComponent implements OnInit, AfterViewInit {
  laboratoriosFavoritos: any[] = [];
  laboratorioSeleccionado: Laboratorio | null = null;
  private modalInstance: Modal | null = null;

  @ViewChild('modalLaboratorio') modalLaboratorio!: ElementRef;

  constructor(
    private favoritosService: FavoritosService,
    private laboratoriosService: LaboratoriosService,
    private router: Router
  ) { }

  ngOnInit(): void {
    const favoritos = this.favoritosService.obtenerFavoritos();
    const sesion = this.favoritosService.obtenerSesion();

    if (!sesion || sesion.tipo === 'admin') {
      alert('Debes iniciar sesión como usuario normal para ver tus favoritos.');
      this.router.navigate(['/']);
      return;
    }

    const favoritosUsuario = favoritos.filter(f => f.email === sesion.email);
    this.laboratoriosService.getLaboratorios().subscribe(todosLaboratorios => {
      this.laboratoriosFavoritos = todosLaboratorios.filter(lab =>
        favoritosUsuario.some(f => f.laboratorioId === lab.id)
      ).map(lab => ({ ...lab, esFavorito: true }));
    });
  }

  ngAfterViewInit(): void {
    if (this.modalLaboratorio) {
      this.modalInstance = new Modal(this.modalLaboratorio.nativeElement);
    }
  }

  abrirModal(laboratorio: Laboratorio): void {
    this.laboratorioSeleccionado = laboratorio;
    this.modalInstance?.show();
  }

  manejarFavorito(id: number): void {
    this.favoritosService.alternarFavorito(id);
    this.laboratoriosFavoritos = this.laboratoriosFavoritos.filter(l => l.id !== id);
  }
}