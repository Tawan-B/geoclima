package br.com.unifacisa.geoclima.controller.response;

public record MunicipioHomeResponse(
        String codigoIbge,
        String nome,
        String uf,
        MapaResponse mapa
) {
    public record MapaResponse(
            double latitude,
            double longitude,
            int zoom
    ) {
    }
}
