package br.com.unifacisa.geoclima.repository;

import br.com.unifacisa.geoclima.domain.Municipio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface MunicipioRepository extends JpaRepository<Municipio, UUID> {

    Optional<Municipio> findByCodigoIbge(String codigoIbge);
    
}

