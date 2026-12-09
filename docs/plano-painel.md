# Plano do painel da associação de hotéis de Port Alder

## 1. Visão e objetivo

Construir um painel estático, aberto diretamente no navegador, para a diretoria
acompanhar os 14 hotéis fictícios de Port Alder. O painel deve transformar o
dataset sintético Nice Rooms em indicadores comparáveis e ajudar a discutir
desempenho, decisões semanais de preço e avaliações dos hóspedes.

O painel apresenta dados de 2027 e 2028, conforme os registros disponíveis. Ele
descreve o que foi observado; não recomenda preços, não prevê resultados e não
prova que uma decisão de preço causou um resultado.

## 2. Público e as 3 decisões que o painel apoia

**Público principal:** diretoria da associação de hotéis. A interface também
deve ser simples o bastante para um gerente consultar seu hotel.

1. **Quais hotéis precisam rever preço ou posicionamento?** Comparar cada hotel
   com os pares do mesmo tier e identificar desempenho abaixo ou acima do índice
   de referência.
2. **Vale manter a política de ajuste semanal de preço?** Comparar os resultados
   registrados após aumentar, manter ou reduzir o preço, sem interpretar a
   associação como prova de causa.
3. **Onde concentrar esforços para melhorar a experiência do hóspede?** Ver a
   distribuição das notas e identificar hotéis ou tiers com mais avaliações
   baixas.

## 3. As 3 perguntas e qual gráfico responde cada uma

| Pergunta | Gráfico principal | Leitura |
|---|---|---|
| Como cada hotel vai frente aos concorrentes diretos? | Barras horizontais de RGI por hotel, com referência em 100; hotéis agrupados ou identificados por tier | RGI acima de 100 indica desempenho acima do índice de referência; abaixo de 100, abaixo da referência. |
| As decisões semanais de preço funcionam? | Barras empilhadas a 100% mostrando a proporção de resultados “better”, “in line” e “worse” para cada ação (“raise”, “hold” e “lower”) | Compara os resultados registrados por ação. Exibir também as contagens para não esconder tamanhos de amostra diferentes. |
| O que os hóspedes dizem? | Barras empilhadas da distribuição de notas de 1 a 5, por hotel ou tier selecionado | Mostra a composição das avaliações; considerar a quantidade de avaliações junto com as notas. |

Um gráfico de linhas adicional pode mostrar o RevPAR por mês, com uma série por
hotel quando a seleção for pequena. Se muitos hotéis estiverem selecionados,
priorizar uma visualização legível (por exemplo, o hotel selecionado e a
referência do tier) em vez de sobrepor séries difíceis de comparar.

## 4. Wireframe em texto (ASCII), versão desktop e versão celular

**Desktop**

```text
+-----------------------------------------------------------------------+
| Nice Rooms | Painel da associação de hotéis de Port Alder             |
+-----------------------------------------------------------------------+
| Ano [Todos v]   Tier [Todos v]   Hotel [Todos v]                       |
+------------------+------------------+------------------+---------------+
| Ocupação         | RevPAR           | RGI médio         | Nota média    |
+------------------+------------------+------------------+---------------+
| RGI por hotel (comparação com referência 100) | RevPAR por mês        |
+-----------------------------------------------+-----------------------+
| Resultados por ação de preço                  | Notas dos hóspedes    |
+-----------------------------------------------+-----------------------+
| Tabela comparativa por hotel                                         |
+-----------------------------------------------------------------------+
| Fonte: dataset sintético Nice Rooms. Dados fictícios.                 |
+-----------------------------------------------------------------------+
```

**Celular**

```text
+------------------------------+
| Nice Rooms                   |
| Port Alder                   |
+------------------------------+
| Ano [Todos v]                |
| Tier [Todos v]               |
| Hotel [Todos v]              |
+------------------------------+
| Ocupação                     |
| RevPAR                       |
| RGI médio                    |
| Nota média                   |
+------------------------------+
| RGI por hotel                |
+------------------------------+
| RevPAR por mês               |
+------------------------------+
| Resultados por ação de preço |
+------------------------------+
| Notas dos hóspedes           |
+------------------------------+
| Tabela comparativa           |
| (rolagem horizontal se       |
| necessária)                  |
+------------------------------+
| Fonte e aviso de dados       |
+------------------------------+
```

## 5. Requisitos funcionais

- Calcular e exibir pelo menos quatro KPIs a partir de `DADOS`: ocupação,
  RevPAR, RGI médio e nota média. Não inserir resultados numéricos de exemplo
  como se fossem resultados reais.
- Exibir pelo menos três gráficos feitos com Chart.js, coerentes com as
  perguntas: RGI por hotel, resultados por ação de preço e distribuição de
  notas. O gráfico mensal de RevPAR é complementar.
- Exibir uma tabela comparativa gerada dos dados filtrados, com hotel, tier,
  ocupação, RevPAR, RGI e nota média. Cada coluna deve ter título e unidade ou
  explicação quando aplicável.
- Oferecer filtros de ano, tier e hotel. Os filtros podem ser usados em
  conjunto e devem atualizar, na mesma interação, todos os KPIs, gráficos e a
  tabela.
- Oferecer uma opção “Todos” nos filtros. Ao selecionar tier, limitar a lista
  de hotéis aos hotéis daquele tier; uma seleção de hotel incompatível deve ser
  limpa ou substituída por “Todos”.
- Se os filtros não encontrarem registros para uma visualização, mostrar uma
  mensagem clara naquela área, como “Sem dados para os filtros selecionados”.
  Não exibir valores antigos como se fossem atuais.
- Se não houver dados para um KPI, mostrar “—” e uma explicação breve, sem
  dividir por zero.
- Informar a fonte no rodapé: `dashboard/dados.js` (dataset Nice Rooms), com o
  aviso explícito de que os dados são sintéticos e os hotéis são fictícios.
- Carregar a biblioteca Chart.js por CDN com versão fixa. Não usar outras
  bibliotecas.

## 6. Requisitos não funcionais

- Responsivo para computador e celular, com Flexbox e regras `@media`.
- HTML semântico, com `header`, `main`, `section`, `article` e `footer` onde
  fizerem sentido.
- Acessível por teclado, com rótulos associados aos filtros, contraste
  adequado, foco visível e textos alternativos ou resumos textuais para os
  gráficos.
- Não apresentar erros no console em uso normal, inclusive quando um filtro
  resultar em conjunto vazio.
- Abrir `dashboard/index.html` diretamente no navegador, sem servidor,
  instalação, `fetch` ou `localStorage`.
- Usar apenas HTML, CSS e JavaScript puros, além do Chart.js via CDN. O painel
  depende de conexão à internet para carregar a biblioteca Chart.js.
- Manter nomes de variáveis em português e comentários em português quando um
  comentário for necessário.

## 7. Estrutura de arquivos

Todos os arquivos do painel ficam na pasta `dashboard/`:

- `index.html`: estrutura semântica, controles de filtro, áreas de KPIs,
  gráficos, tabela e rodapé. Carrega Chart.js por CDN e os scripts locais.
- `style.css`: apresentação, responsividade, foco e estados sem dados.
- `script.js`: leitura da variável global `DADOS`, filtros, cálculos e
  atualização da interface e dos gráficos.
- `dados.js`: define a variável global `DADOS` com os dados fornecidos. Deve
  ser carregado antes de `script.js`.

## 8. Fórmulas de cada KPI a partir de DADOS

Aplicar primeiro os filtros. Para cálculos de hotel/período, agregar os
registros mensais selecionados sem tirar média simples de percentuais.

1. **Ocupação (%)** = soma de `vendidos` ÷ soma de `disponiveis` × 100.
   Considerar apenas registros com denominador maior que zero.
2. **RevPAR** = soma de `receita_quartos` ÷ soma de `disponiveis`.
   Representa a receita de quartos por quarto disponível; não incluir
   `receita_extra`.
3. **RGI médio** = soma de `soma_rgi` ÷ soma de `n_rgi`, considerando apenas
   registros válidos com `n_rgi` maior que zero. Exibir o índice na mesma escala
   dos dados, com 100 como referência de paridade.
4. **Nota média** = soma de (`nota` × `qtd`) ÷ soma de `qtd` nos registros de
   `DADOS.notas` que correspondem aos hotéis e anos selecionados. É uma média
   ponderada pelo número de avaliações, não uma média simples das notas
   agregadas.

Para a tabela, aplicar as mesmas fórmulas separadamente a cada hotel. Para
avaliar decisões, a proporção de cada resultado por ação é:
`soma de qtd daquele resultado e ação ÷ soma de qtd de todos os resultados daquela ação × 100`.
Os campos `acao` e `resultado` devem ser apresentados em português na interface
(aumentar, manter, reduzir; melhor, em linha, pior), preservando os valores
originais como categorias de `DADOS`.

## 9. Fluxo de interação: o que acontece quando o usuário muda um filtro

1. O usuário seleciona ano, tier ou hotel; a opção “Todos” representa ausência
   de restrição naquele filtro.
2. O painel ajusta as opções dependentes: ao mudar tier, atualiza a lista de
   hotéis e remove uma seleção de hotel incompatível.
3. O painel filtra os hotéis e registros de `mensal`, `notas` e `decisoes`,
   relacionando hotel a tier por `DADOS.hoteis` e respeitando os anos
   disponíveis em cada conjunto.
4. Recalcula os KPIs e os valores da tabela usando os registros filtrados.
5. Atualiza os dados dos gráficos. Se uma visualização ficar sem registros,
   substitui o gráfico por sua mensagem de estado vazio; ao voltar a haver
   dados, volta a exibi-lo.
6. Mantém filtros, KPIs, tabela e gráficos sincronizados, sem recarregar a
   página.

## 10. Fases de desenvolvimento

- [ ] Conferir que `dashboard/dados.js` contém a variável `DADOS` e os campos
  descritos neste plano.
- [ ] Criar a estrutura semântica da página e incluir os filtros, áreas de
  KPIs, gráficos, tabela e rodapé.
- [ ] Criar o estilo base e o layout responsivo para desktop e celular.
- [ ] Implementar filtros e estado vazio, incluindo a relação entre hotel e
  tier.
- [ ] Implementar as fórmulas dos KPIs e os cálculos da tabela a partir de
  `DADOS`.
- [ ] Criar e atualizar os gráficos Chart.js para RGI, decisões de preço e
  avaliações; incluir RevPAR mensal se a visualização permanecer legível.
- [ ] Revisar acessibilidade, textos, formatação dos valores e aviso de dados
  sintéticos.
- [ ] Abrir `dashboard/index.html` diretamente no navegador e executar os
  testes de aceite abaixo.

## 11. Critérios de aceite e como testar cada um

1. **Abre sem servidor:** abrir `dashboard/index.html` diretamente no navegador.
   A página deve carregar os dados locais e a interface sem exigir instalação
   ou servidor; verificar que há conexão para o CDN do Chart.js.
2. **Dados vêm da fonte:** conferir no console que `DADOS` está definido após
   carregar `dados.js`; confirmar que a página não usa requisições `fetch` nem
   armazenamento local.
3. **KPIs calculados:** escolher um hotel e ano e comparar cada KPI com o
   cálculo manual das linhas correspondentes em `DADOS`. Confirmar que
   ocupação, RevPAR e nota são ponderados/somados pelas quantidades corretas e
   que RGI usa `soma_rgi` e `n_rgi`.
4. **Gráficos respondem às perguntas:** conferir que existem os três gráficos
   principais, que usam os dados e filtros atuais, e que o gráfico de RGI
   identifica a referência 100.
5. **Tabela gerada:** comparar uma linha da tabela com os dados e fórmulas do
   hotel selecionado; nenhuma métrica deve ser digitada manualmente.
6. **Filtros sincronizados:** mudar ano, tier e hotel, individualmente e em
   combinação. KPIs, tabela e todos os gráficos devem refletir o mesmo recorte.
   Mudar tier também deve resolver uma seleção de hotel incompatível.
7. **Sem resultados:** selecionar uma combinação sem registros, se disponível,
   ou testar temporariamente com um recorte vazio. As áreas correspondentes
   devem explicar que não há dados, sem valores desatualizados, divisões por
   zero ou erros no console.
8. **Responsividade e semântica:** testar a janela em largura de computador e
   celular e verificar que conteúdo não fica inacessível; navegar pelos filtros
   usando teclado e verificar rótulos, foco e resumo textual dos gráficos.
9. **Transparência:** confirmar que o rodapé identifica Nice Rooms e declara
   que os dados são sintéticos e os hotéis fictícios.

## 12. Decisões que você tomou e que eu posso mudar

- **Filtros:** planejei ano, tier e hotel, com “Todos” disponível e filtros
  combináveis. Se quiser simplificar, pode manter apenas um ou dois.
- **Comparação competitiva:** usei RGI e a referência 100, além da identificação
  de tier, para orientar a comparação entre pares. Se o significado ou escala
  do RGI no dataset for diferente, ajustar a explicação antes de implementar.
- **KPIs:** escolhi ocupação, RevPAR, RGI médio e nota média por serem calculáveis
  com os campos fornecidos. Receita total pode ser adicionada como KPI se for
  mais útil à diretoria.
- **Avaliações:** o gráfico principal mostra distribuição de notas, não apenas
  a média, para não esconder avaliações baixas.
- **Decisões de preço:** escolhi proporções de resultados por ação e contagens
  visíveis. A apresentação deve deixar claro que os dados são observacionais e
  não demonstram causalidade.
- **Biblioteca:** planejei Chart.js 4.4.7 via CDN com versão fixa. Se o curso ou
  ambiente exigir outra versão, ela pode ser trocada mantendo o carregamento
  direto pelo navegador.
- **RevPAR mensal:** deixei esse gráfico como complementar, pois muitas séries
  simultâneas podem dificultar a leitura em uma tela pequena.
