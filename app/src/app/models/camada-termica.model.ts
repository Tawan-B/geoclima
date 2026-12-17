export interface CamadaTermica {
  type: 'FeatureCollection';
  features: FeatureTermica[];
}

export interface FeatureTermica {
  type: 'Feature';
  geometry: {
    type: 'MultiPolygon';
    coordinates: number[][][][];
  };
  properties: {
    areaId: string;
    nome: string;
    temperatura: number;
    temperaturaBase?: number;
    unidade: string;
  };
}
