import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges
} from '@angular/core';

import { DecimalPipe } from '@angular/common';

import { CelulaSelecionada } from '../../models/celula-selecionada.model';

@Component({
  selector: 'app-intervencao',
  imports: [DecimalPipe],
  templateUrl: './intervencao.html',
  styleUrl: './intervencao.css'
})
export class Intervencao implements OnChanges {

  @Input({ required: true })
  celula!: CelulaSelecionada;

  @Output()
  fechar = new EventEmitter<void>();

  coberturaArborea = 0;

  readonly coberturaMaxima = 60;
  readonly reducaoMaxima = 3;

  get reducaoTemperatura(): number {
    return this.reducaoMaxima *
      (this.coberturaArborea / this.coberturaMaxima);
  }

  get temperaturaProjetada(): number {
    return this.celula.temperatura - this.reducaoTemperatura;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['celula'] && !changes['celula'].firstChange) {
      this.coberturaArborea = 0;
    }
  }

  atualizarCobertura(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.coberturaArborea = Number(input.value);
  }

  
}