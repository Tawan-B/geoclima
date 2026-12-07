package br.com.unifacisa.geoclima.controller;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.unifacisa.geoclima.controller.response.MunicipioHomeResponse;
import br.com.unifacisa.geoclima.service.MunicipioService;
import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/api/v1/municipios")
@RequiredArgsConstructor
public class MunicipioController {

    private final MunicipioService municipioService;

    @GetMapping("/inicial")
    public MunicipioHomeResponse buscarMunicipioInicial() {
        return municipioService.buscarMunicipioInicial();
    }

    @GetMapping(value = "/{codigoIbge}/limite", produces = MediaType.APPLICATION_JSON_VALUE)
    public String buscarLimiteGeoJson(@PathVariable String codigoIbge) {
        return municipioService.buscarLimiteGeoJson(codigoIbge);
    }
}

