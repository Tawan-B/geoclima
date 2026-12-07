package br.com.unifacisa.geoclima.repository;

import br.com.unifacisa.geoclima.domain.Municipio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface MunicipioRepository extends JpaRepository<Municipio, UUID> {

    Optional<Municipio> findByCodigoIbge(String codigoIbge);
    
    @Query(value = """
    	    SELECT jsonb_build_object(
    	        'type', 'Feature',
    	        'geometry', ST_AsGeoJSON(m.geom)::jsonb,
    	        'properties', jsonb_build_object(
    	            'codigoIbge', m.codigo_ibge,
    	            'nome', m.nome,
    	            'uf', m.uf
    	        )
    	    )::text
    	    FROM municipio m
    	    WHERE m.codigo_ibge = :codigoIbge
    	      AND m.geom IS NOT NULL
    	    """, nativeQuery = true)
    	Optional<String> buscarLimiteGeoJson(
    	    @Param("codigoIbge") String codigoIbge
    	);
    
}

