import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Modal } from 'bootstrap';
import { FavoritosService } from 'src/app/services/favoritos.service';
import { LaboratoriosService, Laboratorio } from 'src/app/services/laboratorios.service';

@Component({
  selector: 'app-categoria',
  templateUrl: './categoria.component.html',
  styleUrls: ['./categoria.component.css']
})
export class CategoriaComponent implements OnInit, AfterViewInit {
  laboratorios: any[] = [];
  laboratorioSeleccionado: Laboratorio | null = null;
  tipo: string = '';
  private modalInstance: Modal | null = null;

  @ViewChild('modalLaboratorio') modalLaboratorio!: ElementRef;

  constructor(
    private route: ActivatedRoute,
    private favoritosService: FavoritosService,
    private router: Router,
    private laboratoriosService: LaboratoriosService
  ) { }



  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.tipo = params.get('tipo') || '';
      this.laboratoriosService.getLaboratoriosPorCategoria(this.tipo).subscribe(laboratoriosCrudos => {
        this.laboratorios = laboratoriosCrudos.map((lab: Laboratorio) => ({
          ...lab,
          esFavorito: this.favoritosService.esFavorito(lab.id)
        }));
      });
    });
  }

  manejarFavorito(laboratorioId: number): void {
    const resultado = this.favoritosService.alternarFavorito(laboratorioId);

    if (resultado === 'login') {
      alert('Debes iniciar sesión como usuario normal para agregar laboratorios a favoritos.');
      this.router.navigate(['/login']);
      return;
    }

    const lab = this.laboratorios.find(l => l.id === laboratorioId);
    if (lab) {
      lab.esFavorito = !lab.esFavorito;
    }

    alert(resultado);
  }

  ngAfterViewInit(): void {
    this.modalInstance = new Modal(this.modalLaboratorio.nativeElement);
  }

  abrirModal(laboratorio: Laboratorio): void {
    this.laboratorioSeleccionado = laboratorio;
    this.modalInstance?.show();
  }
}