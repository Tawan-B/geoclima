# Registro de utilização de IA — GeoClima

**Projeto:** GeoClima  
**Versão deste registro:** 0.2  
**Data de atualização:** 16/12/2026  
**Responsável pelo uso e pela revisão:** autor do projeto

Este arquivo substitui, como registro vigente, o PDF `Registro_de_Utilização_da_IA.pdf` gerado em 07/12/2026. O PDF permanece no repositório como evidência da fase anterior. O texto daquele PDF não foi transcrito aqui porque o arquivo está compactado e o conteúdo corrido não pôde ser recuperado com fidelidade.

## 1. Para que serve este registro

Declarar onde a IA entrou no trabalho, o que ela produziu e o que continuou sendo decisão e revisão humanas. A IA não é autora do projeto. O código, os textos e os números que ficaram no repositório foram aceitos por quem conduz o GeoClima.

## 2. Duas formas de uso

### Fase 1 — chat na web, até 07/12/2026

Ferramenta: ChatGPT, no site, em conversa avulsa.

Uso: consulta. Pedidos de método, explicação e dicas de implementação. A resposta era lida e, quando servia, adaptada manualmente no código. Não havia agente com acesso ao repositório, nem edição direta dos arquivos.

Evidência: `Registro_de_Utilização_da_IA.pdf`, com metadados de geração pelo ChatGPT em 07/12/2026.

### Fase 2 — Cursor em modo local com agente, a partir de 16/12/2026

Ferramenta: Cursor, no computador local, em modo agente. O agente lê o repositório, edita arquivos, roda comandos e confere o resultado no navegador quando o site está no ar.

Diferença prática em relação à fase 1: a IA deixa de só sugerir um trecho no chat e passa a alterar o projeto. Por isso cada entrega dela precisa ser revista no diff, executada de novo e, se for o caso, ajustada ou descartada.

O agente também chegou a subir a API e o `ng serve` para testar. Esses processos ocupam as portas `8080` e `4200`. Eles não encerram sozinhos quando a resposta termina. Quando isso aconteceu, foram encerrados para não impedir a subida pelo IDE.

## 3. O que o agente fez nesta fase

Trabalho realizado na sessão de 16/12/2026, em cima do código que já existia (API, mapa, limite do IBGE, popup e simulação de arborização):

| Pedido | O que foi alterado | Revisão necessária |
|---|---|---|
| Card abaixo da previsão | Componente de panorama térmico da grade | Conferir se os limiares batem com a legenda |
| Notas educacionais | Texto só nas células do Açude Velho, do Açude de Bodocongó e nas células a partir de 30,8 °C | Confirmar no mapa que uma célula fria do interior não recebe nota de açude |
| Temperatura da grade | Migração `V5__aproximar_temperatura_urbana.sql`, aproximando a mancha urbana ao mapa de 2014 e estimando o interior | Lembrar, na apresentação, que não é medição de satélite |
| Arborização visível | A cor e o valor da célula mudam quando o controle de cobertura muda | Repetir o caso CT-10 do plano de testes |
| Documentação | Este arquivo, o `README.md` e o `TestCasePlan.md` | Ler e assinar como registro do autor |

O agente também consultou a OpenStreetMap para localizar o Açude de Bodocongó e leu a figura de temperatura de superfície anexada na conversa para desenhar a aproximação. A figura não foi copiada pixel a pixel. A grade continua com 2.572 células.

## 4. O que a IA não fez

- Não mediu temperatura de superfície.
- Não substituiu a malha do IBGE nem a previsão da Open-Meteo.
- Não gravou cenário nem intervenção no banco.
- Não decidiu o escopo do trabalho. Os pedidos (card, notas, aproximar o mapa da figura, fazer a célula mudar de cor, atualizar a documentação) partiram do autor.
- Não dispensa a repetição dos testes antes da apresentação. O plano marca o que foi só observado durante o desenvolvimento.

## 5. Como usar daqui para a frente

1. Pedir uma alteração com o resultado esperado, não só com a tecnologia.
2. Ler o diff antes de aceitar. Código de agente entra no projeto como qualquer outro código.
3. Subir API e site nas portas habituais e repetir o fluxo na tela.
4. Se um terminal do agente continuar em "Aguardando terminal", é um servidor ainda ligado, não uma espera por nova mensagem. Encerrar esse processo antes de subir de novo pelo IDE.
5. Anotar neste arquivo a data, a ferramenta e o que foi aceito, quando houver outra sessão relevante.

## 6. Declaração sugerida

Na fase inicial, a IA foi usada em chat na web como apoio de método e dicas. A partir de 16/12/2026, o desenvolvimento passou a usar o Cursor em modo local com agente, com edição assistida do código. As sugestões foram revisadas pelo autor. Os dados territoriais vêm do IBGE, a previsão vem da Open-Meteo, e a temperatura da grade é uma aproximação didática, não uma medição.
