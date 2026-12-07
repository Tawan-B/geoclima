package br.com.unifacisa.geoclima.repository;

import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class CamadaGeograficaRepository {

    private final JdbcTemplate jdbcTemplate;

    public String buscarGeoJson(UUID camadaId) {

        String sql = """
            SELECT jsonb_build_object(
                'type', 'FeatureCollection',
                'features', COALESCE(
                    jsonb_agg(
                        jsonb_build_object(
                            'type', 'Feature',
                            'geometry', ST_AsGeoJSON(a.geom)::jsonb,
                            'properties', jsonb_build_object(
                                'areaId', a.id,
                                'nome', a.nome,
                                'temperatura', i.valor,
                                'unidade', i.unidade
                            )
                        )
                        ORDER BY a.nome
                    ),
                    '[]'::jsonb
                )
            )::text
            FROM area_analise a
            JOIN indicador_territorial i
                ON i.area_id = a.id
            WHERE i.camada_id = ?
              AND i.metrica = 'temperatura_superficie'
            """;

        return jdbcTemplate.queryForObject(
            sql,
            String.class,
            camadaId
        );
    }
}

