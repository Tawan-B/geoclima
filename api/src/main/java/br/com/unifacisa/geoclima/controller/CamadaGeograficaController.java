package br.com.unifacisa.geoclima.controller;

import java.util.UUID;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.unifacisa.geoclima.service.CamadaGeograficaService;
import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/api/v1/camadas")
@RequiredArgsConstructor
public class CamadaGeograficaController {

    private final CamadaGeograficaService camadaService;

    @GetMapping(value = "/{camadaId}/geojson",produces = MediaType.APPLICATION_JSON_VALUE)
    public String buscarGeoJson(@PathVariable UUID camadaId) {
        return camadaService.buscarGeoJson(camadaId);
    }
}
