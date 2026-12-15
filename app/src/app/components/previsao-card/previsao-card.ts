import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';

import { PrevisaoTempoService } from '../../services/previsao-tempo.service';
import { PrevisaoAmanha } from '../../models/previsao-tempo.model';

@Component({
  selector: 'app-previsao-card',
  imports: [DecimalPipe],
  templateUrl: './previsao-card.html',
  styleUrl: './previsao-card.css'
})
export class PrevisaoCard implements OnInit {

  private previsaoService = inject(PrevisaoTempoService);

  previsao: PrevisaoAmanha | null = null;

  public readonly carregando = signal(false);
  erro = false;

  ngOnInit(): void {
    this.carregando.set(true);

    this.previsaoService.buscarPrevisaoAmanha().subscribe({
      next: (resposta) => {

        this.previsao = resposta;
        this.carregando.set(false);
      },
      error: (erro) => {
        console.error('ERRO AO BUSCAR PREVISÃO:', erro);

        this.erro = true;
        this.carregando.set(false);
      }
    });
  }

  get descricaoClima(): string {
    const codigo = this.previsao?.codigoClima;

    if (codigo === undefined) return '';

    if (codigo === 0) return 'Céu limpo';
    if ([1, 2].includes(codigo)) return 'Parcialmente nublado';
    if (codigo === 3) return 'Nublado';
    if ([45, 48].includes(codigo)) return 'Neblina';
    if ([51, 53, 55, 56, 57].includes(codigo)) return 'Garoa';
    if ([61, 63, 65, 66, 67].includes(codigo)) return 'Chuva';
    if ([71, 73, 75, 77].includes(codigo)) return 'Neve';
    if ([80, 81, 82].includes(codigo)) return 'Pancadas de chuva';
    if ([85, 86].includes(codigo)) return 'Pancadas de neve';
    if ([95, 96, 99].includes(codigo)) return 'Tempestade';

    return 'Condição não identificada';
  }

  get iconeClima(): string {
    const codigo = this.previsao?.codigoClima;

    if (codigo === undefined) return '🌤️';

    if (codigo === 0) return '☀️';
    if ([1, 2].includes(codigo)) return '🌤️';
    if (codigo === 3) return '☁️';
    if ([45, 48].includes(codigo)) return '🌫️';
    if ([51, 53, 55, 56, 57].includes(codigo)) return '🌦️';
    if ([61, 63, 65, 66, 67].includes(codigo)) return '🌧️';
    if ([71, 73, 75, 77, 85, 86].includes(codigo)) return '❄️';
    if ([80, 81, 82].includes(codigo)) return '🌧️';
    if ([95, 96, 99].includes(codigo)) return '⛈️';

    return '🌤️';
  }

  get dataFormatada(): string {
    if (!this.previsao) return '';

    return new Date(`${this.previsao.data}T12:00:00`)
      .toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long'
      });
  }
}
