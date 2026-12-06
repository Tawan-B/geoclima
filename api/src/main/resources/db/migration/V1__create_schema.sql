CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE municipio (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo_ibge VARCHAR(7) NOT NULL UNIQUE,
    nome VARCHAR(120) NOT NULL,
    uf CHAR(2) NOT NULL CHECK (uf IN ('PB', 'PE')),
    geom GEOMETRY(MultiPolygon, 4674)
);

CREATE INDEX idx_municipio_geom
    ON municipio USING GIST (geom);


CREATE TABLE camada_geografica (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(120) NOT NULL,
    tipo VARCHAR(30) NOT NULL CHECK (
        tipo IN ('LST', 'VEGETACAO', 'USO_SOLO', 'POPULACAO')
    ),
    fonte VARCHAR(100) NOT NULL,
    data_referencia DATE NOT NULL,
    resolucao_metros NUMERIC(8,2) NOT NULL,
    licenca VARCHAR(100),
    uri_recurso TEXT NOT NULL,
    versao VARCHAR(30) NOT NULL,
    limitacoes TEXT NOT NULL
);


CREATE TABLE area_analise (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    municipio_id UUID NOT NULL REFERENCES municipio(id),
    nome VARCHAR(150) NOT NULL,
    geom GEOMETRY(Geometry, 4674) NOT NULL,
    area_m2 NUMERIC(14,2),
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_area_analise_geom
    ON area_analise USING GIST (geom);


CREATE TABLE indicador_territorial (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_id UUID NOT NULL REFERENCES area_analise(id),
    camada_id UUID NOT NULL REFERENCES camada_geografica(id),
    metrica VARCHAR(100) NOT NULL,
    valor NUMERIC(14,4) NOT NULL,
    unidade VARCHAR(30) NOT NULL,
    metodo_calculo TEXT NOT NULL
);


CREATE TABLE cenario (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    area_id UUID NOT NULL REFERENCES area_analise(id),
    usuario_id UUID,
    nome VARCHAR(150) NOT NULL,
    privado BOOLEAN NOT NULL DEFAULT TRUE,
    versao_metodologia VARCHAR(30) NOT NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE intervencao (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cenario_id UUID NOT NULL REFERENCES cenario(id)
        ON DELETE CASCADE,
    tipo VARCHAR(40) NOT NULL,
    geom GEOMETRY(Geometry, 4674),
    parametros_json JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_intervencao_geom
    ON intervencao USING GIST (geom);


CREATE TABLE resultado_cenario (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cenario_id UUID NOT NULL REFERENCES cenario(id)
        ON DELETE CASCADE,
    indicador VARCHAR(100) NOT NULL,
    valor NUMERIC(14,4) NOT NULL,
    unidade VARCHAR(30) NOT NULL,
    premissas_json JSONB NOT NULL DEFAULT '{}'::jsonb
);
