# GeoClima — Plano e Casos de Testes

**Projeto:** GeoClima — visualização e análise territorial de temperatura de superfície  
**Versão deste documento:** 0.1  
**Data de atualização:** 07/12/2026  
**Situação:** documento de acompanhamento durante o desenvolvimento

## 1. Objetivo

Definir como verificar as funcionalidades já desenvolvidas no GeoClima, registrar os resultados dos testes e orientar a validação das funcionalidades que ainda estão em construção.

O projeto está em desenvolvimento. Portanto, este documento diferencia:
- **Implementado:** funcionalidade já construída e com validação técnica relatada durante o desenvolvimento.
- **A validar:** funcionalidade implementada ou integrada, mas que ainda precisa de uma rodada formal de testes registrada.
- **Planejado/em desenvolvimento:** funcionalidade ainda não concluída; os casos correspondentes servem como critérios futuros de aceitação.

## 2. Escopo atual

O escopo validável nesta etapa inclui:

1. API Spring Boot para consulta do município inicial.
2. API para obtenção do limite municipal em GeoJSON.
3. API para obtenção da camada térmica em GeoJSON.
4. Persistência espacial no PostgreSQL/PostGIS.
5. Visualização do mapa no Angular com Leaflet.
6. Exibição do limite municipal e da grade térmica simulada.
7. Controles de visibilidade das camadas, sujeitos à validação no navegador.

A seleção interativa de células e a criação de cenários/intervenções fazem parte da evolução prevista, mas não devem ser consideradas concluídas até que sejam implementadas e testadas.

> **Nota metodológica:** os valores de temperatura atualmente apresentados são simulados por uma fórmula determinística para demonstrar o funcionamento do sistema. Não são medições reais de temperatura de superfície.

## 3. Ambiente de testes

| Item | Configuração |
|---|---|
| Backend | Spring Boot 4.1.3 / Java 21 |
| Build backend | Maven |
| Banco de dados | PostgreSQL com extensão PostGIS |
| Porta do banco | 5433 (ambiente local configurado) |
| API | `http://localhost:8080` |
| Frontend | Angular |
| Servidor frontend | `http://localhost:4200` |
| Biblioteca cartográfica | Leaflet |
| Município de referência | Campina Grande — PB |
| Código IBGE | `2504009` |
| Camada térmica de demonstração | `90d14e46-2a9b-43cc-b6e8-152ab9c7e798` |

As URLs e portas devem ser ajustadas caso o ambiente de execução seja diferente.

## 4. Pré-condições gerais

- PostgreSQL e PostGIS instalados e em execução.
- Banco de dados configurado conforme as propriedades da API.
- Migrações Flyway aplicadas sem erro.
- API Spring Boot em execução.
- Aplicação Angular em execução.
- Navegador atualizado com acesso à internet para carregar os tiles do OpenStreetMap.
- Dados de Campina Grande e da camada térmica de demonstração presentes no banco.

## 5. Casos de teste

### CT-01 — Carregar município inicial

**Objetivo:** verificar se a API retorna os dados do município inicial.

**Pré-condições:** API em execução e dados iniciais cadastrados.

**Passos:**
1. Enviar uma requisição GET para `/api/v1/municipios/inicial`.
2. Verificar o status HTTP.
3. Conferir os campos retornados.

**Resultado esperado:**
- Resposta HTTP 200.
- Município retornado: Campina Grande.
- Código IBGE: `2504009`.
- UF: `PB`.
- Configuração do mapa contém latitude, longitude e zoom.

**Situação:** implementado; endpoint testado durante o desenvolvimento.  
**Resultado da execução formal:** preencher na próxima rodada de testes.

### CT-02 — Consultar limite municipal em GeoJSON

**Objetivo:** verificar se a API disponibiliza a geometria do município.

**Pré-condições:** CT-01 disponível e geometria municipal cadastrada.

**Passos:**
1. Enviar GET para `/api/v1/municipios/2504009/limite`.
2. Verificar o status HTTP.
3. Conferir a estrutura GeoJSON.
4. Conferir as propriedades do município.

**Resultado esperado:**
- Resposta HTTP 200.
- Objeto GeoJSON do tipo `Feature`.
- Geometria do tipo `MultiPolygon`.
- Propriedades identificam Campina Grande/PB.
- Coordenadas retornadas são válidas e podem ser interpretadas pelo Leaflet.

**Situação:** implementado; endpoint testado durante o desenvolvimento.  
**Resultado da execução formal:** preencher na próxima rodada de testes.

### CT-03 — Consultar camada térmica em GeoJSON

**Objetivo:** verificar se a API retorna as células de análise e seus indicadores térmicos.

**Pré-condições:** camada térmica e indicadores cadastrados.

**Passos:**
1. Enviar GET para `/api/v1/camadas/90d14e46-2a9b-43cc-b6e8-152ab9c7e798/geojson`.
2. Verificar o status HTTP.
3. Conferir o tipo da coleção.
4. Conferir se cada feição possui geometria e propriedades térmicas.

**Resultado esperado:**
- Resposta HTTP 200.
- GeoJSON do tipo `FeatureCollection`.
- Feições com geometria e propriedades `areaId`, `nome`, `temperatura` e `unidade`.
- Na massa de dados atual, espera-se encontrar 2.572 feições.

**Situação:** implementado; endpoint e retorno da coleção testados durante o desenvolvimento.  
**Resultado da execução formal:** preencher na próxima rodada de testes.

### CT-04 — Integridade das geometrias armazenadas

**Objetivo:** verificar a consistência espacial das geometrias municipais e das células.

**Pré-condições:** acesso ao banco PostgreSQL/PostGIS.

**Passos sugeridos (SQL):**

```sql
SELECT
    codigo_ibge,
    ST_SRID(geom) AS srid,
    ST_GeometryType(geom) AS tipo,
    ST_IsValid(geom) AS geometria_valida
FROM municipio
WHERE codigo_ibge = '2504009';

SELECT
    COUNT(*) AS total,
    COUNT(*) FILTER (WHERE ST_IsValid(geom)) AS validas,
    COUNT(*) FILTER (WHERE ST_SRID(geom) = 4674) AS srid_4674
FROM area_analise;
```

**Resultado esperado:**
- Geometria de Campina Grande com SRID 4674, tipo MultiPolygon e válida.
- As células de análise devem possuir geometrias válidas e SRID 4674.
- A massa atual contém 2.572 células.

**Situação:** implementado; verificações espaciais realizadas durante o desenvolvimento.  
**Resultado da execução formal:** preencher na próxima rodada de testes.

### CT-05 — Correspondência entre células e indicadores térmicos

**Objetivo:** verificar se todas as células possuem indicador de temperatura na camada de demonstração.

**Pré-condições:** dados da camada térmica cadastrados.

**Passos sugeridos (SQL):**

```sql
SELECT
    COUNT(*) AS total_celulas,
    COUNT(i.id) AS celulas_com_indicador,
    COUNT(*) FILTER (WHERE i.id IS NULL) AS celulas_sem_indicador
FROM area_analise a
LEFT JOIN indicador_territorial i
    ON i.area_id = a.id
   AND i.camada_id = '90d14e46-2a9b-43cc-b6e8-152ab9c7e798'
   AND i.metrica = 'temperatura_superficie';
```

**Resultado esperado:**
- 2.572 células na massa atual.
- 2.572 células com indicador.
- Nenhuma célula sem indicador.

**Situação:** implementado; conferência realizada durante o desenvolvimento.  
**Resultado da execução formal:** preencher na próxima rodada de testes.

### CT-06 — Carregar o mapa no frontend

**Objetivo:** verificar a integração entre Angular, API e Leaflet.

**Pré-condições:** backend e frontend em execução.

**Passos:**
1. Acessar `http://localhost:4200`.
2. Aguardar o carregamento dos dados.
3. Verificar o título e o município.
4. Conferir a renderização do mapa base, limite municipal e grade térmica.

**Resultado esperado:**
- O município de Campina Grande é apresentado.
- O mapa base é carregado.
- O limite municipal é desenhado.
- A grade térmica é exibida sobre o município.
- Não há erro de carregamento que impeça a visualização.

**Situação:** implementado; integração e visualização confirmadas durante o desenvolvimento.  
**Resultado da execução formal:** preencher na próxima rodada de testes.

### CT-07 — Consultar o valor de uma célula térmica

**Objetivo:** verificar se o usuário consegue consultar os atributos de uma célula no mapa.

**Pré-condições:** CT-06 aprovado.

**Passos:**
1. Clicar em uma célula da grade térmica.
2. Conferir o conteúdo do popup.

**Resultado esperado:**
- O popup apresenta o nome da célula.
- O popup apresenta a temperatura e sua unidade.

**Situação:** implementado no frontend; validar formalmente em navegador.

### CT-08 — Alternar visibilidade das camadas

**Objetivo:** verificar se o controle do Leaflet permite exibir e ocultar as camadas.

**Pré-condições:** controle de camadas integrado ao mapa.

**Passos:**
1. Abrir o controle de camadas.
2. Desmarcar a camada de temperatura.
3. Verificar se a grade térmica desaparece.
4. Marcar novamente a camada.
5. Desmarcar o limite municipal e verificar seu desaparecimento.

**Resultado esperado:**
- Cada camada pode ser exibida ou ocultada independentemente.
- A alteração não remove os dados nem impede a navegação no mapa.

**Situação:** implementação proposta; confirmar o comportamento no navegador.

### CT-09 — Selecionar e desmarcar células térmicas

**Objetivo:** permitir que o usuário selecione células para uma futura intervenção.

**Pré-condições:** implementação da seleção interativa concluída.

**Passos:**
1. Clicar em uma célula.
2. Verificar o destaque visual.
3. Selecionar uma segunda célula.
4. Verificar se ambas permanecem selecionadas.
5. Clicar novamente na primeira célula.

**Resultado esperado:**
- A célula selecionada recebe destaque visual.
- A seleção de uma segunda célula não remove a primeira.
- Clicar novamente em uma célula selecionada remove sua seleção.
- Os identificadores das células selecionadas são mantidos sem duplicidade.

**Situação:** em desenvolvimento; não considerar aprovado antes da implementação e execução.

### CT-10 — Criar cenário e registrar intervenção

**Objetivo:** verificar a persistência de cenários e intervenções ambientais.

**Pré-condições:** funcionalidades de cenário e intervenção implementadas na API e no frontend.

**Passos:**
1. Criar um cenário associado a uma área de análise.
2. Adicionar uma intervenção ao cenário.
3. Consultar os registros persistidos.
4. Verificar a associação entre cenário, área e intervenção.

**Resultado esperado:**
- Cenário persistido corretamente.
- Intervenção associada ao cenário correto.
- Parâmetros da intervenção armazenados.
- Integridade referencial preservada.

**Situação:** planejado; ainda não executável nesta etapa.

## 6. Registro de execução

Preencher esta tabela conforme os testes forem executados no ambiente local ou de apresentação.

| Caso | Data | Resultado (Aprovado/Reprovado/Pendente) | Observações |
|---|---|---|---|
| CT-01 | — | Pendente de registro formal | Endpoint já testado durante desenvolvimento |
| CT-02 | — | Pendente de registro formal | GeoJSON já testado durante desenvolvimento |
| CT-03 | — | Pendente de registro formal | Coleção de 2.572 feições já testada |
| CT-04 | — | Pendente de registro formal | Verificações espaciais realizadas |
| CT-05 | — | Pendente de registro formal | Integridade dos indicadores conferida |
| CT-06 | — | Pendente de registro formal | Mapa integrado e visualizado |
| CT-07 | — | Pendente de registro formal | Popup implementado; validar no navegador |
| CT-08 | — | Pendente de registro formal | Validar controles de camadas |
| CT-09 | — | Não implementado/concluído | Seleção de células em desenvolvimento |
| CT-10 | — | Não implementado | Persistência de cenários/intervenções futura |

## 7. Critérios gerais de aceitação

- As APIs devem responder com os códigos HTTP esperados.
- As estruturas GeoJSON devem ser válidas e compatíveis com o Leaflet.
- As geometrias espaciais devem preservar SRID e validade.
- O frontend deve apresentar estados de carregamento e erro sem quebrar a aplicação.
- A camada térmica deve ser identificada como simulada.
- Funcionalidades futuras só devem ser marcadas como aprovadas após implementação e execução dos respectivos testes.

## 8. Observações

Este plano é incremental e deve ser atualizado à medida que o GeoClima evoluir. Os testes já realizados durante a implementação foram registrados como evidência de desenvolvimento, mas a tabela de execução formal deve ser preenchida pelo responsável pelo projeto após repetir os procedimentos e observar os resultados no ambiente de teste.
