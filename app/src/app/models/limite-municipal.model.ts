export interface LimiteMunicipal {
  type: 'Feature';

  geometry: {
    type: 'MultiPolygon';
    coordinates: number[][][][];
  };

  properties: {
    codigoIbge: string;
    nome: string;
    uf: string;
  };
}
