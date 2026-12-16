-- Aproxima a grade da mancha urbana de Campina Grande ao mapa de
-- temperatura de superfície de 2014: miolo quente, açudes mais frios.
-- Fora dessa elipse o valor é uma estimativa do interior do município.

UPDATE indicador_territorial AS indicador
SET
    valor = ROUND(calculo.temperatura::numeric, 2),
    metodo_calculo = 'Aproximação didática do mapa de temperatura de superfície da área urbana de Campina Grande em 2014. Fora da mancha urbana o valor é estimado.'
FROM (
    WITH base AS (
        SELECT
            area.id AS area_id,
            ST_Y(ST_Centroid(area.geom))::float8 AS lat,
            ST_X(ST_Centroid(area.geom))::float8 AS lon
        FROM area_analise AS area
    ),
    deslocado AS (
        SELECT
            *,
            (lon - (-35.900)) * 111.32 * cos(radians(-7.22)) AS dx,
            (lat - (-7.232)) * 110.574 AS dy
        FROM base
    ),
    influencia AS (
        SELECT
            *,
            (power(dx / 8.2, 2) + power(dy / 7.2, 2)) AS urbano,
            exp(GREATEST(-40, -(
                power((lon - (-35.879)) * 111.32 * cos(radians(-7.22)), 2)
                + power((lat - (-7.219)) * 110.574, 2)
            ) / (2 * power(1.9, 2)))) AS centro,
            exp(GREATEST(-40, -(
                power((lon - (-35.892)) * 111.32 * cos(radians(-7.22)), 2)
                + power((lat - (-7.204)) * 110.574, 2)
            ) / (2 * power(1.5, 2)))) AS norte,
            exp(GREATEST(-40, -(
                power((lon - (-35.930)) * 111.32 * cos(radians(-7.22)), 2)
                + power((lat - (-7.255)) * 110.574, 2)
            ) / (2 * power(1.6, 2)))) AS sudoeste,
            exp(GREATEST(-40, -(
                power((lon - (-35.872)) * 111.32 * cos(radians(-7.22)), 2)
                + power((lat - (-7.248)) * 110.574, 2)
            ) / (2 * power(1.7, 2)))) AS sul,
            exp(GREATEST(-40, -(
                power((lon - (-35.860)) * 111.32 * cos(radians(-7.22)), 2)
                + power((lat - (-7.224)) * 110.574, 2)
            ) / (2 * power(1.45, 2)))) AS leste,
            exp(GREATEST(-40, -(
                power((lon - (-35.882)) * 111.32 * cos(radians(-7.22)), 2)
                + power((lat - (-7.226)) * 110.574, 2)
            ) / (2 * power(1.05, 2)))) AS acude_velho,
            exp(GREATEST(-40, -(
                power((lon - (-35.916)) * 111.32 * cos(radians(-7.22)), 2)
                + power((lat - (-7.214)) * 110.574, 2)
            ) / (2 * power(1.05, 2)))) AS acude_bodocongo,
            0.32 * sin(lat * 4200.0) + 0.26 * cos(lon * 3900.0) AS variacao
        FROM deslocado
    )
    SELECT
        area_id,
        CASE
            WHEN urbano <= 1 THEN
                LEAST(31.4, GREATEST(26.4,
                    29.85
                    + (
                        2.05 * centro
                        + 1.45 * norte
                        + 1.35 * sudoeste
                        + 1.25 * sul
                        + 1.15 * leste
                    ) * (0.42 + 0.58 * exp(-1.35 * urbano))
                    - 6.2 * acude_velho
                    - 3.2 * acude_bodocongo
                    + variacao
                ))
            ELSE
                LEAST(28.5, GREATEST(26.4,
                    27.45
                    - 0.5 * LEAST(sqrt(urbano) - 1, 2.0)
                    + variacao * 0.6
                ))
        END AS temperatura
    FROM influencia
) AS calculo
WHERE indicador.area_id = calculo.area_id
  AND indicador.metrica = 'temperatura_superficie';
