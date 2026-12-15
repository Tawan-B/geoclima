import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CelulaSelecionada } from '../../models/celula-selecionada.model';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-intervencao',
  imports: [DecimalPipe],
  templateUrl: './intervencao.html',
  styleUrl: './intervencao.css'
})
export class Intervencao {

  @Input({ required: true })
  celula!: CelulaSelecionada;

  @Output()
  fechar = new EventEmitter<void>();

}
