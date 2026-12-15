import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  Output,
  EventEmitter,
  OnDestroy,
  ViewChild,
  NgZone,
  inject
} from '@angular/core';

import { CelulaSelecionada } from '../../models/celula-selecionada.model';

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

        const { areaId, nome, temperatura, unidade } = feature.properties;

        const popup = document.createElement('div');

        const titulo = document.createElement('strong');
        titulo.textContent = nome;

        const identificador = document.createElement('p');
        identificador.textContent = `ID: ${areaId}`;

        const informacaoTemperatura = document.createElement('p');
        informacaoTemperatura.textContent =
          `Temperatura: ${temperatura} ${unidade}`;

        const botao = document.createElement('button');
        botao.textContent = 'Simular intervenção';
        botao.className = 'botao-simular';

        botao.addEventListener('click', () => {
        this.zone.run(() => {
          this.solicitarIntervencao.emit();
          this.mapa.closePopup();
        });
      });

        popup.append(
          titulo,
          informacaoTemperatura,
          botao
        );

        layer.bindPopup(popup);

        layer.on('click', () => {
          this.selecionarCelula(feature, layer);
        });

      }

    });
  }

  private selecionarCelula(feature: any, layer: L.Layer): void {

    console.log('CLIQUE DETECTADO:', feature.properties);

    const propriedades = feature.properties;

    if (this.camadaSelecionada) {
      this.camadaTermicaLayer.resetStyle(this.camadaSelecionada);
    }

    if (layer instanceof L.Path) {
      this.camadaSelecionada = layer;

      layer.setStyle({
        color: '#ffffff',
        weight: 3,
        opacity: 1,
        fillOpacity: 1
      });

      layer.bringToFront();
    }

    this.zone.run(() => {
      const celula: CelulaSelecionada = {
        areaId: propriedades.areaId,
        nome: propriedades.nome,
        temperatura: propriedades.temperatura,
        unidade: propriedades.unidade
      };

      this.celulaSelecionadaChange.emit(celula);
    });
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

    if (temperatura < 28) return '#2563eb';
    if (temperatura < 30) return '#38bdf8';
    if (temperatura < 32) return '#34d399';
    if (temperatura < 34) return '#facc15';
    if (temperatura < 36) return '#f97316';

    return '#dc2626';
  }

  ngOnDestroy(): void {
    this.mapa?.remove();
  }
}
