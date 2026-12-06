package br.com.unifacisa.geoclima.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.unifacisa.geoclima.controller.response.MunicipioHomeResponse;
import br.com.unifacisa.geoclima.service.MunicipioService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/municipios")
@RequiredArgsConstructor
public class MunicipioController {

    private final MunicipioService municipioService;

    @GetMapping("/inicial")
    public MunicipioHomeResponse buscarMunicipioInicial() {
        return municipioService.buscarMunicipioInicial();
    }
}
