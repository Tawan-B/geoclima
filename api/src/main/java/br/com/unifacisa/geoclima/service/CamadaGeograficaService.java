package br.com.unifacisa.geoclima.service;

import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import br.com.unifacisa.geoclima.repository.CamadaGeograficaRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CamadaGeograficaService {

    private final CamadaGeograficaRepository camadaRepository;

    public String buscarGeoJson(UUID camadaId) {

        String geoJson = camadaRepository.buscarGeoJson(camadaId);

        if (geoJson == null || geoJson.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Dados geográficos não encontrados.");
        }

        return geoJson;
    }
}

