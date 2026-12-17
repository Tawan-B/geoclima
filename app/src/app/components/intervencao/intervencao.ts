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
import { contextoDaCelula } from '../../contexto/contexto-celula';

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

  @Output()
  temperaturaSimulada = new EventEmitter<number>();

  coberturaArborea = 0;

  readonly coberturaMaxima = 60;
  readonly reducaoMaxima = 3;

  get reducaoTemperatura(): number {
    return this.reducaoMaxima *
      (this.coberturaArborea / this.coberturaMaxima);
  }

  get temperaturaProjetada(): number {
    return this.celula.temperaturaBase - this.reducaoTemperatura;
  }

  get contexto() {
    return contextoDaCelula(this.celula.nome, this.celula.temperaturaBase);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['celula']) {
      this.sincronizarCobertura();
    }
  }

  atualizarCobertura(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.coberturaArborea = Number(input.value);
    this.temperaturaSimulada.emit(this.temperaturaProjetada);
  }

  private sincronizarCobertura(): void {
    const reducao = Math.max(
      0,
      this.celula.temperaturaBase - this.celula.temperatura
    );

    this.coberturaArborea = Math.min(
      this.coberturaMaxima,
      (reducao / this.reducaoMaxima) * this.coberturaMaxima
    );
  }

  
}