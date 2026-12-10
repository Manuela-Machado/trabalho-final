# Inteligência de receita para os hotéis de Port Alder

*Relatório executivo para a diretoria da associação · Dados de 2027 e 2028 · Trabalho final de Ciência de Dados (LabEduc)*

**Resumo.** Os 14 hotéis somaram US$ 236,0 milhões em receita total nos dois anos, com ocupação média de 70,7%. Em três linhas:

- **Desempenho:** 6 hotéis rendem mais por quarto que os concorrentes diretos e 8 rendem menos. A diferença vem mais do **preço** do que da ocupação.
- **Decisões de preço:** aumentar, manter ou reduzir dão resultados parecidos na semana seguinte. Os dados **não mostram vantagem clara** para nenhuma das opções.
- **Hóspedes:** a nota média é 3,31 e 56% das avaliações têm 3 estrelas ou menos. Cobrança e limpeza são os problemas que mais derrubam a nota, e a nota **não explica** a receita.

## 1. Como está o desempenho de cada hotel frente aos concorrentes?

Usamos o **RGI**: a receita por quarto disponível (RevPAR) do hotel dividida pela dos concorrentes do mesmo tier. Cem significa empate; o mercado fica em 100,6.

- **Acima de 100 (6 hotéis):** The Lantern House (138), Northgate Inn (118), Harborlight Suites (116), Marisol Bay Resort (112), Kestrel Park (109) e Alder & Quay (104).
- **Abaixo de 100 (8 hotéis):** os mais distantes são The Foxglove (76), Ridgeline Motor Inn (85) e Willowmere Lodge (87). O Paloma Court (99,6) está praticamente no empate.
- **O que explica a diferença é o preço:** o índice de preço dos hotéis vai de 77 a 138, enquanto o de ocupação fica entre 95 e 105. O Lantern House cobra 38% acima dos concorrentes e mantém a ocupação no mesmo nível (99,9).

*(Gráfico: RGI médio por hotel, no PDF.)*

## 2. As decisões semanais de preço estão funcionando?

Analisamos 1.442 decisões e comparamos o RevPAR da semana seguinte com o da semana da decisão ("melhor" = subiu mais de 1,5%; "pior" = caiu mais de 1,5%).

| Decisão | Decisões | Melhor | Igual | Pior |
|---|---:|---:|---:|---:|
| Aumentar | 634 | 38% | 31% | 31% |
| Manter | 619 | 38% | 32% | 31% |
| Reduzir | 189 | 43% | 27% | 31% |

- **Resposta:** os resultados são muito parecidos entre as três opções.
- **Como ler:** a pequena vantagem de reduzir vem de apenas 189 decisões e não é conclusiva. Além disso, a semana seguinte também muda por época do ano e eventos, então **isto não prova que a decisão causou o resultado**.

## 3. O que os hóspedes dizem, e isso tem relação com o resultado financeiro?

Foram 12.077 avaliações. Em 29% a nota é 1 ou 2 estrelas e em 56% é 3 ou menos.

- **Motivos:** os seis cenários de problema (condição do quarto, barulho, cobrança, fila no check-in, limpeza e wifi) somam 52% das avaliações. Os que mais derrubam a nota são **cobrança (1,6)** e **limpeza (1,7)**.
- **Onde está o problema:** 7 hotéis têm mais de 30% de avaliações de 1 ou 2 estrelas, com destaque para Northgate Inn (39%) e Ridgeline Motor Inn (36%). Os hotéis respondem a todas as avaliações de 1 a 3 estrelas (em cerca de 21 horas), mas só a 29% das de 4 e 5.
- **Relação com o financeiro:** no mercado inteiro a nota parece acompanhar a receita (correlação 0,22), mas **dentro de cada tier a relação desaparece** (entre -0,06 e 0,03). A ligação vem do nível do hotel (luxo tem nota e receita maiores), não da nota em si. Exemplo: o Northgate Inn tem o 2º maior RGI e a menor nota média (2,94).

## Recomendações

1. **Rever preço e posicionamento dos hotéis com RGI abaixo de 100**, começando por The Foxglove, Ridgeline Motor Inn e Willowmere Lodge, usando o preço de referência do mercado (MARS) como guia.
2. **Não avaliar a política de preço só pelo resultado da semana seguinte.** Para saber se uma decisão funciona, é preciso comparar com hotéis semelhantes que não mudaram o preço.
3. **Priorizar cobrança e limpeza** (auditar a conta e reembolsar; refazer a limpeza e inspecionar) e acompanhar os 7 hotéis com mais de 30% de avaliações negativas, mesmo os que vão bem financeiramente.

## Limitações

Os dados são **sintéticos** (gerados por simulação): as conclusões valem para a Port Alder fictícia, não para o mercado real. Há apenas dois anos de dados (2027 tem 362 noites e 2028 tem 366). Os resultados descrevem **associações, não causas**. O RGI compara cada hotel com o seu tier; em tiers de dois hotéis, quando um fica bem acima o outro tende a ficar abaixo. Parte das recomendações de preço do dataset foi alterada de propósito (3%).

*Fonte: dataset Nice Rooms: Hotel Revenue, MARS and Reviews (Kaggle, CC BY 4.0). Painel: manuela-machado.github.io/trabalho-final/dashboard/*
