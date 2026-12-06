DELETE FROM municipio
WHERE codigo_ibge = '2507507';

INSERT INTO municipio (codigo_ibge, nome, uf)
VALUES ('2504009', 'Campina Grande', 'PB');