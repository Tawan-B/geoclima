package br.com.unifacisa.geoclima.mapper;

import br.com.unifacisa.geoclima.controller.response.MunicipioHomeResponse;
import br.com.unifacisa.geoclima.domain.Municipio;

public class MunicipioMapper {

    public static MunicipioHomeResponse toHomeResponse(Municipio municipio) {
        return new MunicipioHomeResponse(
                municipio.getCodigoIbge(),
                municipio.getNome(),
                municipio.getUf(),
                new MunicipioHomeResponse.MapaResponse(-7.2307, -35.8811, 12)
        );
    }
}
