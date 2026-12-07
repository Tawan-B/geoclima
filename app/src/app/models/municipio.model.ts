export interface Municipio {
  codigoIbge: string;
  nome: string;
  uf: string;
  mapa: Mapa;
}

export interface Mapa {
  latitude: number;
  longitude: number;
  zoom: number;
}