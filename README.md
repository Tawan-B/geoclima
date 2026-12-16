# GeoClima

Aplicação de monitoramento e simulação ambiental urbana de Campina Grande (PB). O mapa mostra o limite municipal do IBGE, uma grade de temperatura de superfície e uma previsão do tempo. Dá para consultar uma célula e simular o efeito local da arborização.

O município de referência é Campina Grande, código IBGE `2504009`.

## O que a aplicação faz

- Carrega o município inicial e o limite municipal em GeoJSON.
- Desenha o mapa com Leaflet e tiles do OpenStreetMap.
- Exibe 2.572 células de temperatura de superfície. A camada começa desligada no controle do mapa e é ativada em **Temperatura de superfície**.
- Mostra, ao clicar numa célula, o nome, a temperatura e, quando couber, uma nota educacional.
- Simula arborização de 0% a 60%, com redução didática de até 3 °C. A cor da célula muda na hora e permanece ao fechar o painel.
- Mostra a previsão de amanhã para Campina Grande, consultada na Open-Meteo.
- Resume a grade no card **Panorama térmico**: média, extremos e a parcela de células amenas, moderadas e quentes.

As notas educacionais aparecem só em células ligadas a um lugar:

- entorno do Açude Velho;
- entorno do Açude de Bodocongó;
- células a partir de 30,8 °C, com possíveis causas do calor de superfície (pouca arborização, muito asfalto, telhados que absorvem sol).

## O que estes números são

A temperatura da grade não é uma medição de satélite. A migração `V5__aproximar_temperatura_urbana.sql` aproxima o desenho da mancha urbana ao mapa de temperatura de superfície de Campina Grande em 2014: miolo mais quente, açudes mais frios. Fora dessa mancha, no interior do município, o valor é estimado. A faixa usada na tela vai de cerca de 26 °C a 32 °C.

A redução por arborização também é didática. Ela não é gravada no banco. A opção **Materiais e superfícies frias** aparece no painel apenas como referência visual.

## Stack

| Parte | Tecnologia |
|---|---|
| API | Spring Boot 4.1.3, Java 21, Maven |
| Banco | PostgreSQL com PostGIS, porta local `5433`, banco `geoclima` |
| Migrações | Flyway |
| Frontend | Angular 22 |
| Mapa | Leaflet e OpenStreetMap |
| Previsão | Open-Meteo |

## Como executar

1. Subir o PostgreSQL com PostGIS e o banco `geoclima` na porta `5433`. As credenciais locais estão em `api/src/main/resources/application.yaml`.
2. Na pasta `api`, com o Java 21:

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.11"
.\mvnw.cmd spring-boot:run
```

A API fica em `http://localhost:8080`. Na primeira subida desta versão, o Flyway aplica a migração da temperatura urbana.

3. Na pasta `app`:

```powershell
npm install
npm start
```

O site abre em `http://localhost:4200`. O navegador precisa de internet para os tiles do mapa e para a previsão.

## Endpoints

- `GET /api/v1/municipios/inicial`
- `GET /api/v1/municipios/2504009/limite`
- `GET /api/v1/camadas/90d14e46-2a9b-43cc-b6e8-152ab9c7e798/geojson`

## Documentos

- [TestCasePlan.md](TestCasePlan.md) — casos de teste do escopo atual.
- [Registro_de_Utilização_da_IA.md](Registro_de_Utilização_da_IA.md) — uso de IA no projeto.
- `app/README.md` — comandos do Angular CLI.

## Fora do escopo atual

- Gravar cenário ou intervenção no banco.
- Selecionar várias células ao mesmo tempo.
- Tratar a segunda intervenção (materiais frios) como simulação funcional.
- Trocar a aproximação térmica por uma série oficial de temperatura de superfície.
