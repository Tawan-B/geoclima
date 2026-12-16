# GeoClima — Plano e casos de teste

**Projeto:** GeoClima — temperatura de superfície, previsão e simulação de arborização em Campina Grande  
**Versão deste documento:** 0.2  
**Data de atualização:** 16/12/2026  
**Situação:** alinhado ao escopo implementado nesta data

## 1. Objetivo

Descrever como verificar o que o GeoClima faz hoje. O plano separa o que já foi exercitado durante o desenvolvimento do que ainda precisa ser repetido por quem apresenta o trabalho.

Situações usadas abaixo:

- **Observado em desenvolvimento:** o comportamento foi visto no ambiente local em 16/12/2026. Ainda vale repetir antes da apresentação.
- **Implementado, a repetir:** o código existe, mas esta rodada não refez o teste de ponta a ponta.
- **Fora do escopo:** não faz parte do produto atual. Não deve ser cobrado como pronto.

## 2. Escopo atual

1. API do município inicial, do limite municipal e da camada térmica.
2. Persistência espacial no PostgreSQL/PostGIS, com a temperatura regravada pela migração `V5`.
3. Mapa Leaflet com limite do IBGE, grade térmica e controle de camadas.
4. Popup da célula, com nota educacional só onde ela se aplica.
5. Simulação local de arborização, com mudança de cor da célula.
6. Card de previsão do tempo de amanhã (Open-Meteo).
7. Card de panorama térmico da grade.

A seleção de várias células ao mesmo tempo e a gravação de cenários no banco não fazem parte deste escopo.

> A grade aproxima o mapa de temperatura de superfície da área urbana de Campina Grande em 2014. O interior do município é estimado. A arborização reduz até 3 °C de forma didática e não persiste no banco.

## 3. Ambiente

| Item | Configuração |
|---|---|
| Backend | Spring Boot 4.1.3 / Java 21 |
| Build | Maven (`mvnw`) |
| Banco | PostgreSQL + PostGIS, porta `5433`, banco `geoclima` |
| API | `http://localhost:8080` |
| Frontend | Angular 22 em `http://localhost:4200` |
| Mapa | Leaflet e OpenStreetMap |
| Previsão | Open-Meteo |
| Município | Campina Grande — PB, IBGE `2504009` |
| Camada térmica | `90d14e46-2a9b-43cc-b6e8-152ab9c7e798` |
| Células | 2.572 |

A camada **Temperatura de superfície** entra desmarcada. É preciso ligá-la no controle do mapa.

## 4. Pré-condições

- PostgreSQL e PostGIS em execução, com as migrações Flyway aplicadas, inclusive a `V5`.
- API e aplicação Angular em execução.
- Navegador com acesso à internet, para os tiles e para a Open-Meteo.

## 5. Casos de teste

### CT-01 — Carregar município inicial

**Objetivo:** a API devolve Campina Grande.

**Passos:**
1. `GET /api/v1/municipios/inicial`.
2. Conferir o status e os campos.

**Resultado esperado:**
- HTTP 200.
- Nome Campina Grande, UF `PB`, código `2504009`.
- A configuração do mapa traz latitude, longitude e zoom.

**Situação:** implementado, a repetir.

### CT-02 — Consultar o limite municipal

**Objetivo:** o limite do IBGE sai em GeoJSON utilizável pelo Leaflet.

**Passos:**
1. `GET /api/v1/municipios/2504009/limite`.
2. Conferir o tipo da geometria.

**Resultado esperado:**
- HTTP 200.
- `Feature` com geometria `MultiPolygon`.
- Propriedades identificam Campina Grande/PB.

**Situação:** implementado, a repetir.

### CT-03 — Consultar a camada térmica

**Objetivo:** a grade sai completa, já com a aproximação urbana da migração `V5`.

**Passos:**
1. `GET /api/v1/camadas/90d14e46-2a9b-43cc-b6e8-152ab9c7e798/geojson`.
2. Contar as feições e olhar `temperatura` e `unidade`.

**Resultado esperado:**
- HTTP 200.
- `FeatureCollection` com 2.572 feições.
- Cada feição tem `areaId`, `nome`, `temperatura` e `unidade`.
- As temperaturas ficam em torno de 26,4 °C a 31,4 °C.

**Situação:** implementado, a repetir. A migração `V5` atualizou as 2.572 linhas em 16/12/2026.

### CT-04 — Geometrias válidas

**Objetivo:** município e células permanecem em SIRGAS 2000.

**Passos:**

```sql
SELECT codigo_ibge, ST_SRID(geom), ST_GeometryType(geom), ST_IsValid(geom)
FROM municipio
WHERE codigo_ibge = '2504009';

SELECT COUNT(*) AS total,
       COUNT(*) FILTER (WHERE ST_IsValid(geom)) AS validas,
       COUNT(*) FILTER (WHERE ST_SRID(geom) = 4674) AS srid_4674
FROM area_analise;
```

**Resultado esperado:**
- Município `MultiPolygon`, SRID 4674, geometria válida.
- 2.572 células válidas no mesmo SRID.

**Situação:** implementado, a repetir.

### CT-05 — Toda célula tem temperatura

**Objetivo:** não falta indicador na camada de demonstração.

**Passos:**

```sql
SELECT COUNT(*) AS total_celulas,
       COUNT(i.id) AS celulas_com_indicador,
       COUNT(*) FILTER (WHERE i.id IS NULL) AS celulas_sem_indicador,
       MIN(i.valor) AS minima,
       MAX(i.valor) AS maxima
FROM area_analise a
LEFT JOIN indicador_territorial i
    ON i.area_id = a.id
   AND i.camada_id = '90d14e46-2a9b-43cc-b6e8-152ab9c7e798'
   AND i.metrica = 'temperatura_superficie';
```

**Resultado esperado:**
- 2.572 células e 2.572 indicadores.
- Nenhuma célula sem indicador.
- Mínima próxima de 26,4 e máxima próxima de 31,4.

**Situação:** implementado, a repetir.

### CT-06 — Abrir o mapa

**Objetivo:** a tela inicial junta API, mapa e cards.

**Passos:**
1. Abrir `http://localhost:4200`.
2. Esperar sair de "Carregando dados geográficos...".
3. Ligar **Temperatura de superfície** no controle do mapa.

**Resultado esperado:**
- Cabeçalho com Campina Grande — PB.
- Limite municipal visível.
- Com a camada ligada, a mancha urbana aparece mais quente (amarelo, laranja e vermelho) e o interior do município, mais frio (azul).
- Há um núcleo mais frio na área do Açude Velho.
- Os cards de previsão e de panorama térmico aparecem à direita em tela larga.

**Situação:** observado em desenvolvimento em 16/12/2026. Naquela execução a média municipal ficou em 27,7 °C, com cerca de 75% das células até 28,5 °C e 5% acima de 30,5 °C.

### CT-07 — Consultar uma célula

**Objetivo:** o popup informa a célula sem despejar o identificador interno.

**Passos:**
1. Com a grade ligada, clicar numa célula.
2. Ler o popup.

**Resultado esperado:**
- O popup mostra o nome, no formato "Célula térmica N", e a temperatura em °C.
- Não mostra o UUID da área.
- O botão **Simular intervenção** está presente.

**Situação:** observado em desenvolvimento.

### CT-08 — Nota educacional no lugar certo

**Objetivo:** a nota de corpo d'água não vaza para o resto do município, e a nota de calor só entra nas células quentes.

**Passos:**
1. Clicar numa célula do Açude Velho (por exemplo 1930) e numa do Açude de Bodocongó (por exemplo 1740).
2. Clicar numa célula acima de 30,8 °C.
3. Clicar numa célula fria do interior, longe dos dois açudes.

**Resultado esperado:**
- Açude Velho e Açude de Bodocongó explicam o efeito da água na temperatura e na brisa local, cada um com o seu texto.
- A célula quente mostra **Possíveis causas**.
- A célula fria do interior não mostra nenhuma dessas notas.

**Situação:** as notas por número de célula e por limiar de 30,8 °C estão implementadas. Repetir no navegador depois da migração `V5`, porque várias células mudaram de faixa.

### CT-09 — Ligar e desligar camadas

**Objetivo:** limite e temperatura podem ser ocultados sem quebrar o mapa.

**Passos:**
1. Desmarcar **Temperatura de superfície** e marcar de novo.
2. Desmarcar **Limite municipal** e marcar de novo.

**Resultado esperado:**
- Cada camada some e volta de forma independente.
- O mapa base continua navegável.

**Situação:** implementado, a repetir.

### CT-10 — Simular arborização e ver a célula mudar

**Objetivo:** o controle de cobertura altera a cor e o valor exibidos.

**Passos:**
1. Abrir uma célula quente e clicar em **Simular intervenção**.
2. Mover **Cobertura arbórea** até 60%.
3. Observar a célula no mapa e o popup.
4. Fechar o painel e clicar de novo na mesma célula.

**Resultado esperado:**
- A temperatura projetada cai até 3 °C em relação à temperatura original.
- A cor da célula acompanha a nova temperatura.
- Ao reabrir a célula, o controle volta na cobertura que produziu a cor atual.
- Nada é gravado no banco: um novo carregamento da página restaura o valor da API.

**Situação:** observado em desenvolvimento. A célula 1877 passou de cerca de 31,3 °C (vermelha) para 28,3 °C (azul-clara) com 60% de cobertura.

### CT-11 — Previsão do tempo

**Objetivo:** o card da direita mostra a previsão de amanhã.

**Passos:**
1. Com a home carregada e a internet disponível, ler o card **Previsão do tempo**.
2. Conferir máxima, mínima, chance de chuva, precipitação e vento.
3. Abrir o link da fonte.

**Resultado esperado:**
- O card identifica o dia seguinte e Campina Grande — PB.
- Os números vêm da Open-Meteo.
- Se a consulta falhar, o card mostra erro em vez de quebrar a página.

**Situação:** observado em desenvolvimento, com a Open-Meteo respondendo.

### CT-12 — Panorama térmico

**Objetivo:** o resumo usa a mesma grade do mapa, inclusive depois de uma simulação.

**Passos:**
1. Ligar a camada térmica e ler média, faixas e célula mais quente.
2. Arborizar uma célula quente até 60%.
3. Olhar de novo a média e a célula mais quente.

**Resultado esperado:**
- As faixas são até 28,5 °C, de 28,5 °C a 30,5 °C e acima de 30,5 °C.
- O texto deixa claro que a mancha urbana aproxima o mapa de 2014 e que o interior é estimado.
- Depois da simulação, a média e os extremos consideram a temperatura já alterada na tela.

**Situação:** o card foi visto com a grade nova. O recálculo após a simulação está implementado e deve ser repetido na apresentação.

### CT-13 — Estados de falha

**Objetivo:** a home não quebra se a API estiver fora do ar.

**Passos:**
1. Parar a API.
2. Recarregar `http://localhost:4200`.

**Resultado esperado:**
- A página mostra que não foi possível carregar os dados do município.
- O restante da interface não dispara um erro não tratado.

**Situação:** implementado, a repetir.

## 6. Fora do escopo

Estes itens existiam como evolução no plano de 07/12/2026 e não devem ser apresentados como prontos:

- Seleção múltipla de células, com marcar e desmarcar em conjunto.
- Criar cenário, gravar intervenção e consultar isso depois pela API.
- Simulação funcional de materiais e superfícies frias.

## 7. Registro de execução

| Caso | Data | Resultado | Observações |
|---|---|---|---|
| CT-01 | — | A repetir | Endpoint existente |
| CT-02 | — | A repetir | GeoJSON do limite |
| CT-03 | 16/12/2026 | Observado em desenvolvimento | `V5` atualizou 2.572 temperaturas |
| CT-04 | — | A repetir | SQL de validade espacial |
| CT-05 | — | A repetir | Incluir mínima e máxima depois da `V5` |
| CT-06 | 16/12/2026 | Observado em desenvolvimento | Mancha urbana quente e interior azul |
| CT-07 | 16/12/2026 | Observado em desenvolvimento | Popup sem UUID |
| CT-08 | — | A repetir | Notas dependem do número da célula e de 30,8 °C |
| CT-09 | — | A repetir | Controle de camadas do Leaflet |
| CT-10 | 16/12/2026 | Observado em desenvolvimento | Célula 1877, de 31,3 °C para 28,3 °C |
| CT-11 | 16/12/2026 | Observado em desenvolvimento | Open-Meteo respondeu |
| CT-12 | 16/12/2026 | Observado em parte | Resumo visto; recálculo após simulação a repetir |
| CT-13 | — | A repetir | API desligada |

## 8. Aceite

- As APIs respondem com o HTTP e o GeoJSON descritos.
- As geometrias seguem SRID 4674 e são válidas.
- A temperatura da grade é tratada como aproximação didática, não como medição.
- A simulação de arborização muda a célula na tela e não grava no banco.
- O que está na seção "Fora do escopo" não entra como funcionalidade entregue.
