import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  ViewChild,
  NgZone,
  inject,
  Output,
  EventEmitter
} from '@angular/core';

import { CelulaSelecionada } from '../../models/celula-selecionada.model';
import { contextoDaCelula } from '../../contexto/contexto-celula';

import * as L from 'leaflet';

import { Mapa as MapaConfig } from '../../models/municipio.model';
import { LimiteMunicipal } from '../../models/limite-municipal.model';
import { CamadaTermica } from '../../models/camada-termica.model';

@Component({
  selector: 'app-mapa',
  imports: [],
  templateUrl: './mapa.html',
  styleUrl: './mapa.css'
})
export class Mapa implements AfterViewInit, OnDestroy {

  private zone = inject(NgZone);

  @Input({ required: true })
  configuracao!: MapaConfig;

  @Input()
  nomeMunicipio = 'Município';

  @ViewChild('mapContainer')
  mapContainer!: ElementRef<HTMLDivElement>;

  @Input({ required: true })
  limite!: LimiteMunicipal;

  @Input({ required: true })
  camadaTermica!: CamadaTermica;

  private mapa!: L.Map;

  private camadaTermicaLayer!: L.GeoJSON;

  private camadaSelecionada: L.Path | null = null;

  @Output()
  celulaSelecionadaChange = new EventEmitter<CelulaSelecionada>();

  @Output()
  solicitarIntervencao = new EventEmitter<void>();

  tipoPainel: 'celula' | 'intervencao' = 'celula';

  ngAfterViewInit(): void {
    this.inicializarMapa();
  }

  private inicializarMapa(): void {
    const { latitude, longitude, zoom } = this.configuracao;

    this.mapa = L.map(this.mapContainer.nativeElement, {
      zoomControl: true,
      scrollWheelZoom: true,
      dragging: true
    }).setView([latitude, longitude], zoom);

    const paneReferencia = this.mapa.createPane('referenciaPane');
    paneReferencia.style.zIndex = '625';

    const mapaBase = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }
    ).addTo(this.mapa);

    const camadaLimite = this.criarCamadaLimite();

    this.camadaTermicaLayer = this.criarCamadaTermica();

    camadaLimite.addTo(this.mapa);

    L.control.layers(
      {
        'OpenStreetMap': mapaBase
      },
      {
        'Limite municipal': camadaLimite,
        'Temperatura de superfície': this.camadaTermicaLayer
      },
      {
        collapsed: false
      }
    ).addTo(this.mapa);

    this.adicionarMarcador(latitude, longitude);
  }

  private criarCamadaLimite(): L.GeoJSON {
    const camada = L.geoJSON(this.limite, {
      style: {
        color: '#2563eb',
        weight: 2,
        opacity: 0.9,
        fillColor: '#3b82f6',
        fillOpacity: 0.08
      }
    });

    this.mapa.fitBounds(camada.getBounds(), {
      padding: [20, 20]
    });

    return camada;
  }

  private criarCamadaTermica(): L.GeoJSON {
    return L.geoJSON(this.camadaTermica as any, {

      style: (feature) => {
        const temperatura = feature?.properties?.['temperatura'];

        return {
          color: '#ffffff',
          weight: 0.7,
          opacity: 0.9,
          fillColor: this.obterCorTemperatura(temperatura),
          fillOpacity: 0.8
        };
      },

      onEachFeature: (feature, layer) => {

        const { nome, temperatura, unidade } = feature.properties;

        const popup = this.montarPopup(
          nome,
          temperatura,
          unidade,
          () => {
            this.selecionarCelula(feature, layer);

            this.zone.run(() => {
              this.solicitarIntervencao.emit();
            });
          }
        );

        layer.bindPopup(popup, {
          maxWidth: 280,
          minWidth: 220,
          autoPan: false,
        });

        layer.on('click', () => {
          this.selecionarCelula(feature, layer);
        });

      }

    });
  }

  private montarPopup(
    nome: string,
    temperatura: number,
    unidade: string,
    aoSimular: () => void
  ): HTMLElement {
    const popup = document.createElement('div');
    popup.className = 'celula-popup';

    const etiqueta = document.createElement('span');
    etiqueta.className = 'celula-popup-tag';
    etiqueta.textContent = 'SUPERFÍCIE';

    const titulo = document.createElement('strong');
    titulo.textContent = nome;

    const temperaturaEl = document.createElement('p');
    temperaturaEl.className = 'celula-popup-temp';

    const valor = document.createElement('b');
    valor.textContent = `${this.formatarTemperatura(temperatura)} ${unidade}`;
    temperaturaEl.append(valor);

    popup.append(etiqueta, titulo, temperaturaEl);

    const contexto = contextoDaCelula(nome, temperatura);

    if (contexto) {
      const nota = document.createElement('div');
      nota.className = `celula-popup-nota ${contexto.tipo}`;

      const lugar = document.createElement('span');
      lugar.className = 'celula-popup-lugar';
      lugar.textContent = contexto.lugar;

      const texto = document.createElement('p');
      texto.textContent = contexto.texto;

      nota.append(lugar, texto);
      popup.append(nota);
    }

    const botao = document.createElement('button');
    botao.textContent = 'Simular intervenção';
    botao.className = 'botao-simular';

    botao.addEventListener('click', (evento) => {
      L.DomEvent.stopPropagation(evento);
      aoSimular();
    });

    popup.append(botao);

    return popup;
  }

  private formatarTemperatura(temperatura: number): string {
    return temperatura.toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
  }

  private selecionarCelula(feature: any, layer: L.Layer): void {

    const propriedades = feature.properties;

    if (this.camadaSelecionada) {
      this.camadaTermicaLayer.resetStyle(this.camadaSelecionada);
    }

    if (layer instanceof L.Path) {
      this.camadaSelecionada = layer;

      layer.bringToFront();
    }

    this.zone.run(() => {
      const celula: CelulaSelecionada = {
        areaId: propriedades.areaId,
        nome: propriedades.nome,
        temperatura: propriedades.temperatura,
        temperaturaBase: this.temperaturaBase(propriedades),
        unidade: propriedades.unidade
      };

      this.celulaSelecionadaChange.emit(celula);
    });
  }

  aplicarTemperatura(areaId: string, temperatura: number): void {
    this.camadaTermicaLayer.eachLayer((layer) => {
      const feature = (layer as L.GeoJSON).feature as {
        properties?: {
          areaId?: string;
          unidade?: string;
          temperatura?: number;
          temperaturaBase?: number;
        };
      } | undefined;
      const propriedades = feature?.properties;

      if (!propriedades || propriedades.areaId !== areaId) {
        return;
      }

      this.temperaturaBase(propriedades);
      propriedades.temperatura = temperatura;

      if (layer instanceof L.Path) {
        layer.setStyle({
          fillColor: this.obterCorTemperatura(temperatura)
        });
      }

      const conteudo = layer.getPopup()?.getContent();

      if (conteudo instanceof HTMLElement) {
        const valor = conteudo.querySelector('.celula-popup-temp b');

        if (valor) {
          valor.textContent =
            `${this.formatarTemperatura(temperatura)} ${propriedades.unidade}`;
        }
      }
    });
  }

  private temperaturaBase(propriedades: {
    temperatura?: number;
    temperaturaBase?: number;
  }): number {
    if (typeof propriedades.temperaturaBase !== 'number') {
      propriedades.temperaturaBase = propriedades.temperatura ?? 0;
    }

    return propriedades.temperaturaBase;
  }

  private adicionarMarcador(latitude: number, longitude: number): void {
    L.circleMarker([latitude, longitude], {
      pane: 'referenciaPane',
      radius: 9,
      color: '#ffffff',
      weight: 3,
      fillColor: '#2563eb',
      fillOpacity: 1
    })
      .addTo(this.mapa)
      .bindPopup(`
        <strong>${this.nomeMunicipio}</strong><br>
        Centro de referência
      `);
  }

  private obterCorTemperatura(temperatura: number): string {

    if (temperatura < 27.6) return '#2563eb';
    if (temperatura < 28.5) return '#38bdf8';
    if (temperatura < 29.5) return '#34d399';
    if (temperatura < 30.5) return '#facc15';
    if (temperatura < 31.1) return '#f97316';

    return '#dc2626';
  }

  ngOnDestroy(): void {
    this.mapa?.remove();
  }
}
