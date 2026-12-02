# Bingo Inteligente V8.1 — Organização das pedras em linguagem didática

Nesta atualização, a etapa 03 do Estúdio de Matriz foi reescrita com duas perguntas: **como sortear?** e **como mostrar na matriz?**.

- Explicações atualizadas automaticamente conforme a modalidade selecionada;
- Exemplos visíveis de par (Paraná → Curitiba) e trio (pedir → peço → pedi);
- Opções para visualizar pares/trios juntos, parcialmente juntos ou espalhados;
- Esclarecimento de que a aparência não altera a ordem do sorteio, os registros anteriores ou as cartelas.

Esta atualização é apenas de linguagem e apresentação: a lógica de sorteios, importação Excel, placar, ranking e projeção é a mesma da V8.

# Bingo Inteligente V8.0 — Estúdio de gerenciamento em tela cheia

## Novidade da versão 8

Dois novos botões **⛶ TELA CHEIA** foram incluídos no painel principal:

1. No painel **Carregar matriz**, abre o gerenciamento da matriz e do sorteio.
2. No painel **Cartelas dos alunos**, abre o gerenciamento das cartelas dos participantes.

Ambos usam o mesmo estúdio com duas abas **Matriz & Sorteio** e **Cartelas dos Alunos**. A tela cheia de **projeção do sorteio** já existente na V7 permanece separada e preservada.

### Aba Matriz & Sorteio

- Importação de matriz nos formatos **XLSX, XLSM e CSV**, por seleção ou arrastando o arquivo.
- Seleção rápida dos formatos **4×6, 5×5, 6×6, 5×6 e 10×3**; campos para linhas e colunas personalizados.
- Ajuste automático de linhas, pré-visualização simultânea e exibição do total de posições e pedras.
- Modo de sorteio vinculado (pares/trios) ou individual; apresentação das pedras em sequência, duas juntas ou embaralhadas, conforme o dicionário.
- Controle para reembaralhar a posição visual sem modificar a sequência do sorteio.
- Link para baixar o modelo Excel do dicionário e das cartelas.

**Capacidade e segurança:** uma grade 4×6 tem 24 posições. Se houver mais pedras que posições ou espaços adicionais necessários para manter grupos juntos, o aplicativo amplia as linhas. Nenhuma pedra é descartada para caber na grade escolhida.

### Aba Cartelas dos Alunos

- Importação das cartelas em **XLSX, XLSM e CSV**, também por seleção ou arrastando.
- Leitura integrada das abas Dicionário e Digitação quando o arquivo da matriz é um Excel flexível preenchido.
- Formatos rápidos **4×5, 4×6, 5×5 e 6×6**, ou linhas/colunas personalizadas para as cartelas individuais.
- Lista pesquisável de estudantes; clique no nome para ver as pedras da cartela e o progresso, com cores de sorteio e avisos sobre palavras ausentes na matriz.
- Modelo CSV para o cadastro de alunos.

## Como executar

1. Extraia os arquivos do ZIP **sem alterar a estrutura** de pastas `vendor/` e `modelos/`.
2. Abra `index.html` no navegador Chrome ou Edge.
3. No painel de controle à esquerda, clique em **⛶ TELA CHEIA** ao lado do upload da matriz.
4. Envie a planilha, escolha o tamanho e a organização do bingo e examine a prévia.
5. Clique na aba **CARTELAS DOS ALUNOS** (ou feche e use o botão de tela cheia do painel dos alunos) e envie as cartelas.
6. Clique em **FINALIZAR CONFIGURAÇÃO**; use o botão de tela cheia geral do cabeçalho para projetar o sorteio, como na V7.

O arquivo `Bingo_Inteligente_V8_Abrir_No_Navegador.html` disponibilizado separadamente é uma alternativa compactada em **um único HTML**, com CSS, JavaScript e biblioteca Excel embutidos. Ele é apropriado para abrir localmente, sem depender dos outros arquivos. O modelo principal para download também está incorporado.

## Recursos preservados

- Sorteio individual ou vinculado com códigos que representam 1, 2 ou 3 pedras.
- Matrizes de números, palavras, estados/capitais, conjugação de verbos etc.
- Projeção com botão Sortear, matriz e Participantes e Histórico.
- Histórico, barras de progresso, ranking, empates e avisos automáticos dos vencedores.
- Exportação/importação de sessão em JSON e relatórios de resultados CSV.
- Compatibilidade com XLSX e XLSM (os dados são lidos, mas macros VBA nunca são executadas), além de CSV (uma tabela por arquivo).

## Compatibilidade

- XLSX e XLSM: podem armazenar Dicionário e Digitação no mesmo arquivo.
- CSV: uma tabela por arquivo; a estrutura de várias abas não é preservada.
- XLS legado: não suportado.
- Toda a interface roda localmente no navegador. Os arquivos não são enviados a servidores.

## Testes da versão 8

Validados em navegador Chromium:
- Os dois novos botões e as duas abas de gerenciamento em tela cheia;
- Formatos de matriz e cartelas, inclusive o ajuste automático de uma escolha 4×6 para 5×6 quando a matriz possui 30 pedras;
- Upload XLSX com 30 pedras e 2 cartelas sincronizadas e upload XLSM;
- Consulta de participantes e alteração do tamanho das cartelas;
- Preservação do histórico durante o gerenciamento e manutenção da tela de sorteio da V7;
- Nenhum erro JavaScript durante os cenários exercitados.
