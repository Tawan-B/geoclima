package br.com.unifacisa.geoclima.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import br.com.unifacisa.geoclima.controller.response.MunicipioHomeResponse;
import br.com.unifacisa.geoclima.domain.Municipio;
import br.com.unifacisa.geoclima.mapper.MunicipioMapper;
import br.com.unifacisa.geoclima.repository.MunicipioRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MunicipioService {

    private static final String MUNICIPIO_INICIAL = "2504009";

    private final MunicipioRepository municipioRepository;

    public MunicipioHomeResponse buscarMunicipioInicial() {

        Municipio municipio = municipioRepository.findByCodigoIbge(MUNICIPIO_INICIAL)
                .orElseThrow(() -> new IllegalStateException("Município inicial não encontrado."));

        return MunicipioMapper.toHomeResponse(municipio);
    }

    public String buscarLimiteGeoJson(String codigoIbge) {

        return municipioRepository.buscarLimiteGeoJson(codigoIbge)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Limite territorial não encontrado para o município informado."));
    }
}

