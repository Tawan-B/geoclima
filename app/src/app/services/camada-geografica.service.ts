import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { CamadaTermica } from '../models/camada-termica.model';

@Service()
export class CamadaGeograficaService {

  private http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/v1/camadas';

  buscarCamadaTermica(camadaId: string): Observable<CamadaTermica> {
    return this.http.get<CamadaTermica>(
      `${this.apiUrl}/${camadaId}/geojson`
    );
  }
}
