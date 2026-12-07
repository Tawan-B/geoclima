import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  ViewChild
} from '@angular/core';

import * as L from 'leaflet';
import { Mapa as MapaConfig } from '../../models/municipio.model';
import { LimiteMunicipal } from '../../models/limite-municipal.model';
import { CamadaTermica } from '../../models/camada-termica.model';

@Component({
  selector: 'app-mapa',
  standalone: true,
  imports: [],
  templateUrl: './mapa.html',
  styleUrl: './mapa.css'
})
export class Mapa implements AfterViewInit, OnDestroy {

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

    // Mapa base
    const mapaBase = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }
    ).addTo(this.mapa);

    // Camadas geográficas
    const camadaLimite = this.criarCamadaLimite();
    const camadaTermica = this.criarCamadaTermica();

    camadaTermica.addTo(this.mapa);
    camadaLimite.addTo(this.mapa);

    // Controle de camadas
    L.control.layers(
      {
        'OpenStreetMap': mapaBase
      },
      {
        'Limite municipal': camadaLimite,
        'Temperatura de superfície': camadaTermica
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
          weight: 0.4,
          fillColor: this.obterCorTemperatura(temperatura),
          fillOpacity: 0.65
        };
      },

      onEachFeature: (feature, layer) => {
        const { nome, temperatura, unidade } = feature.properties;

        layer.bindPopup(`
          <strong>${nome}</strong><br>
          Temperatura: ${temperatura} ${unidade}
        `);
      }

    });
  }

  private adicionarMarcador(latitude: number, longitude: number): void {
    L.circleMarker([latitude, longitude], {
      radius: 9,
      color: '#ffffff',
      weight: 3,
      fillColor: '#2563eb',
      fillOpacity: 1
    })
      .addTo(this.mapa)
      .bindPopup(`<strong>${this.nomeMunicipio}</strong><br>Centro de referência`);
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
