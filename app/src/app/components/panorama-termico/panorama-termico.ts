import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';

import { CamadaTermica } from '../../models/camada-termica.model';

const LIMIAR_MODERADO = 28.5;
const LIMIAR_ELEVADO = 30.5;

@Component({
  selector: 'app-panorama-termico',
  imports: [DecimalPipe],
  templateUrl: './panorama-termico.html',
  styleUrl: './panorama-termico.css',
})
export class PanoramaTermico {
  camada = input.required<CamadaTermica>();

  readonly resumo = computed(() => {
    const features = this.camada().features;

    if (features.length === 0) {
      return null;
    }

    let soma = 0;
    let minima = Infinity;
    let maxima = -Infinity;
    let nomeMaisAmena = '';
    let nomeMaisQuente = '';
    let amenas = 0;
    let moderadas = 0;
    let elevadas = 0;

    for (const feature of features) {
      const temperatura = feature.properties.temperatura;
      soma += temperatura;

      if (temperatura < minima) {
        minima = temperatura;
        nomeMaisAmena = feature.properties.nome;
      }

      if (temperatura > maxima) {
        maxima = temperatura;
        nomeMaisQuente = feature.properties.nome;
      }

      if (temperatura < LIMIAR_MODERADO) {
        amenas++;
      } else if (temperatura < LIMIAR_ELEVADO) {
        moderadas++;
      } else {
        elevadas++;
      }
    }

    const total = features.length;

    return {
      total,
      unidade: features[0].properties.unidade,
      media: soma / total,
      minima,
      maxima,
      nomeMaisAmena,
      nomeMaisQuente,
      percentualAmena: (amenas / total) * 100,
      percentualModerada: (moderadas / total) * 100,
      percentualElevada: (elevadas / total) * 100,
    };
  });

  readonly classificacao = computed(() => {
    const media = this.resumo()?.media;

    if (media === undefined) {
      return '';
    }

    if (media < LIMIAR_MODERADO) {
      return 'Superfície amena';
    }

    if (media < LIMIAR_ELEVADO) {
      return 'Calor moderado';
    }

    return 'Calor elevado';
  });

  readonly leitura = computed(() => {
    const resumo = this.resumo();

    if (!resumo) {
      return '';
    }

    if (resumo.percentualElevada >= 15) {
      return 'A mancha urbana concentra o calor. Arborizar uma célula quente no mapa estima até 3 °C a menos.';
    }

    return 'O calor fica na área urbana, como no mapa de 2014. O interior do município foi estimado mais ameno.';
  });
}
