import { Component, inject, OnInit, signal, viewChild } from '@angular/core';
import { MunicipioService } from '../../services/municipio.service';
import { Municipio } from '../../models/municipio.model';
import { Mapa } from '../../components/mapa/mapa';
import { finalize, forkJoin } from 'rxjs';
import { LimiteMunicipal } from '../../models/limite-municipal.model';
import { CamadaGeograficaService } from '../../services/camada-geografica.service';
import { CamadaTermica } from '../../models/camada-termica.model';
import { Intervencao } from '../../components/intervencao/intervencao';
import { CelulaSelecionada } from '../../models/celula-selecionada.model';
import { PrevisaoCard } from '../../components/previsao-card/previsao-card';
import { PanoramaTermico } from '../../components/panorama-termico/panorama-termico';

@Component({
  imports: [Mapa, Intervencao, PrevisaoCard, PanoramaTermico],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit {

  private municipioService = inject(MunicipioService);

  municipio: Municipio | null = null;

  public readonly carregando = signal(false);
  erro: string | null = null;

  limiteMunicipal: LimiteMunicipal | null = null;

  private camadaGeograficaService = inject(CamadaGeograficaService);

  camadaTermica: CamadaTermica | null = null;


  celulaSelecionada: CelulaSelecionada | null = null;

  mostrarIntervencao = false;

  private readonly mapa = viewChild(Mapa);

  ngOnInit(): void {

    this.carregando.set(true);
    forkJoin({
      municipio: this.municipioService.buscarMunicipioInicial(),
      limite: this.municipioService.buscarLimiteMunicipal('2504009'),
      camadaTermica: this.camadaGeograficaService.buscarCamadaTermica(
        '90d14e46-2a9b-43cc-b6e8-152ab9c7e798'
      )
    })
    .pipe(finalize(() => {
      this.carregando.set(false);
    }))
    .subscribe({
      next: (resposta) => {
        this.municipio = resposta.municipio;
        this.limiteMunicipal = resposta.limite;
        this.camadaTermica = resposta.camadaTermica;
      },
      error: (erro) => {
        console.error('Erro ao carregar dados:', erro);
        this.erro = 'Não foi possível carregar os dados do município.';
      }
    });
  }

  selecionarCelula(celula: CelulaSelecionada): void {
    this.celulaSelecionada = celula;
  }

  abrirIntervencao(): void {
    this.mostrarIntervencao = true;
  }

  fecharIntervencao(): void {
    this.mostrarIntervencao = false;
  }

  atualizarTemperaturaSimulada(temperatura: number): void {
    const celula = this.celulaSelecionada;
    const camada = this.camadaTermica;

    if (!celula || !camada) {
      return;
    }

    this.mapa()?.aplicarTemperatura(celula.areaId, temperatura);

    const feature = camada.features.find(
      (item) => item.properties.areaId === celula.areaId
    );

    if (feature) {
      if (typeof feature.properties.temperaturaBase !== 'number') {
        feature.properties.temperaturaBase = feature.properties.temperatura;
      }

      feature.properties.temperatura = temperatura;
    }

    this.camadaTermica = {
      ...camada,
      features: [...camada.features]
    };
  }
}
