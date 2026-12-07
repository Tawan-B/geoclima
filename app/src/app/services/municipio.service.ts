import { inject, Service } from '@angular/core';
import { Municipio } from '../models/municipio.model';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { LimiteMunicipal } from '../models/limite-municipal.model';

@Service()
export class MunicipioService {

  private http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/v1/municipios';

  buscarMunicipioInicial(): Observable<Municipio> {
    return this.http.get<Municipio>(`${this.apiUrl}/inicial`);
  }

  buscarLimiteMunicipal(codigoIbge: string): Observable<LimiteMunicipal> {
    return this.http.get<LimiteMunicipal>(
      `${this.apiUrl}/${codigoIbge}/limite`
    );
  }
}
