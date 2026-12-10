# Diário de Campo — Manuela Machado da Silva

> RASCUNHO: troque o nome, escolha a OPÇÃO A ou B do erro (apague a outra), confira os trechos dos prompts
> com o texto exato que você enviou e reescreva os "por que foi bom" com as suas palavras.

## 3 Melhores Prompts que Usei

### Prompt 1: Pedir o glossário antes do código, com regras de trabalho
> Estou passando para a etapa 2. Vou criar um novo notebook chamado 02_estatistica [...] Antes de tudo quero que me explique os termos "complicados" que aparecem no comando da atividade para depois seguirmos com as células de código. [...] Sempre comente todos os códigos e faça explicações bem justificadas. Sempre me explique o que você está fazendo e nunca faça nada que eu não pedi. tente sempre seguir o conteúdo do curso e separe as informações novas para colocar no "o que aprendi com a IA".

**Por que foi bom:**
Pedi para entender os termos (média, mediana, desvio padrão, correlação) antes do código, defini a ordem das células e o formato (código seguido de texto) e limitei a IA ao conteúdo do curso. Pedir para separar o que era novo me deixou ver exatamente o que veio da IA e o que eu já sabia.

### Prompt 2: Pedir o plano em Markdown antes de qualquer código
> Contexto: Sou estudante de Ciência de Dados e iniciante em front end [...] Objetivo: ANTES de escrever qualquer código, edite o arquivo docs/plano_painel.md com o planejamento completo do painel. Detalhes: o plano deve conter estas seções, nesta ordem: 1. Visão e objetivo [...] 12. Decisões que você tomou e que eu posso mudar. Restrições: HTML, CSS e JavaScript puros; Chart.js via CDN; sem fetch, sem localStorage, sem frameworks. [...] Formato: apenas o arquivo Markdown, sem código de implementação. Se algo estiver ambíguo, faça no máximo 5 perguntas ANTES de escrever o plano.

**Por que foi bom:**
Usei o modelo Contexto, Objetivo, Detalhes, Restrições e Formato e dei o formato exato dos dados. Proibi código e listei as seções obrigatórias, então o plano virou o contrato das fases seguintes (todo prompt depois começava com "siga o plano"). Isso evitou o "vibe coding" que o professor mostrou, em que a IA inventa funcionalidades.

### Prompt 3: Revisão crítica sem alterar o arquivo
> Faça uma revisão crítica de dashboard/script.js, sem alterar o arquivo. Liste, em ordem de gravidade: erros de lógica, risco de divisão por zero, valores digitados à mão, comparações entre texto e número (ano), vazamento de gráficos (falta de destroy), problemas de acessibilidade e qualquer coisa que o plano não pediu. Para cada item, diga em qual linha está e como corrigir.

**Por que foi bom:**
Separei revisar de alterar, então eu decidia o que corrigir. O checklist era específico e a IA encontrou um problema real: os gráficos continuavam ativos quando os filtros não retornavam dados. Também confirmou que a comparação do ano (texto contra número) estava correta e que não havia divisão por zero nos dados.

## 1 Erro que a AI Cometeu e Como Corrigi
> continue a etapa 3 [...] (a última célula do notebook baixava o banco com `from google.colab import files`)

**O que a AI errou:**
A célula usava `google.colab`, que só existe no Google Colab. Eu estava rodando o notebook no VS Code, e deu `ModuleNotFoundError: No module named 'google'`. A IA não sabia em qual ambiente eu estava.

**Como corrigi:**
Perguntei ao Copilot, que explicou que `google.colab` só existe no Colab. Removi essas linhas e usei `conn.commit()` e `print(os.path.abspath("nice_rooms.db"))` para achar o arquivo no meu computador. Depois disso passei a dizer no prompt em qual ambiente estou (Colab ou VS Code).

## 1 Coisa que Aprendi Graças à Explicação da AI
**O que perguntei:**
> Agora preciso descobrir como no Google Colab ler um arquivo em que cada linha é um registro independente, já que os arquivos estão em jsonl e não em csv. Me ajude a fazer isso com base nas aulas do curso. Lembre-se que sou iniciante. Me explique cada linha do código.

**O que aprendi:**
Em JSONL cada linha do arquivo é um registro independente, e o Pandas lê isso com `pd.read_json(..., lines=True)`. Sem o `lines=True` dá erro, porque o Pandas espera um único bloco de JSON. O curso só cita o `read_json`, sem esse parâmetro. Aprendi também a ler os dados direto de um endereço do GitHub, o que deixa o notebook rodando em qualquer conta, sem depender do meu Drive.

**Como usei esse conhecimento depois:**
Usei em todos os notebooks (laço com lista e dicionário para carregar os 7 arquivos) e na geração do `dados.js` do painel.