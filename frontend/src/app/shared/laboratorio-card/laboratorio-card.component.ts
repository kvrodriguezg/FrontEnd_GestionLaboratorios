import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Laboratorio } from 'src/app/services/laboratorios.service';

@Component({
    selector: 'app-laboratorio-card',
    templateUrl: './laboratorio-card.component.html',
    styleUrls: ['./laboratorio-card.component.css']
})
export class LaboratorioCardComponent {
    @Input() laboratorio!: Laboratorio & { esFavorito?: boolean };
    @Input() mostrarFavorito: boolean = true;
    @Output() verDetalle = new EventEmitter<void>();
    @Output() toggleFavoritoClick = new EventEmitter<number>();

    toggleFavorito(id: number) {
        this.toggleFavoritoClick.emit(id);
    }
}
