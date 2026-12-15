import { inject, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { PrevisaoAmanha } from '../models/previsao-tempo.model';


interface RespostaOpenMeteo {
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    precipitation_sum: number[];
    wind_speed_10m_max: number[];
  };
}

@Service()
export class PrevisaoTempoService {

  private http = inject(HttpClient);

  private readonly url = 'https://api.open-meteo.com/v1/forecast';

  buscarPrevisaoAmanha(): Observable<PrevisaoAmanha> {

    const params = new HttpParams()
      .set('latitude', '-7.2307')
      .set('longitude', '-35.8811')
      .set('daily', [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'precipitation_probability_max',
        'precipitation_sum',
        'wind_speed_10m_max'
      ].join(','))
      .set('timezone', 'America/Sao_Paulo')
      .set('forecast_days', '2');

    return this.http
      .get<RespostaOpenMeteo>(this.url, { params })
      .pipe(
        map(resposta => {

          const indice = 1;

          return {
            data: resposta.daily.time[indice],
            codigoClima: resposta.daily.weather_code[indice],
            temperaturaMaxima: resposta.daily.temperature_2m_max[indice],
            temperaturaMinima: resposta.daily.temperature_2m_min[indice],
            probabilidadeChuva: resposta.daily.precipitation_probability_max[indice],
            precipitacao: resposta.daily.precipitation_sum[indice],
            velocidadeVento: resposta.daily.wind_speed_10m_max[indice]
          };

        })
      );
  }
}
