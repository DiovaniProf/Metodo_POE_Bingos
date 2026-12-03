# Bingo Inteligente V9.1 — Upload e Sincronização — Experiência Visual e Usabilidade

**Principais melhorias:**

- Os botões SORTEAR e REINICIAR aparecem lado a lado, logo acima da matriz no painel normal.
- A palavra inteira permanece junta nas células, com ajuste responsivo da fonte; expressões podem quebrar entre palavras.
- Paleta preserva azul (disponível), verde (sorteada) e amarelo (última), com contraste e destaque de borda na última pedra.
- Escolha **Professor / Aluno** no topo do painel: Professor mostra todo o gerenciamento; Aluno apresenta o foco na cartela, sem informações administrativas.
- Indicadores superiores mais compactos e ranking de leitura mais clara.
- No gerenciamento em tela cheia: guia de cinco etapas Importar → Configurar → Conferir → Sortear → Projetar.
- Avisos de capacidade quando as dimensões escolhidas exigem linhas extras.
- Cartelas sincronizadas via planilha da matriz são corretamente identificadas, mesmo sem upload separado.
- Mantém o sorteio vinculado, o histórico, o aviso de vencedores, os empates e as importações XLSX, XLSM e CSV.

## Como usar

1. Abra `index.html` no Chrome ou Edge. Não depende de servidor nem de Internet.
2. Clique em **Tela cheia** no upload da matriz ou cartelas para abrir o gerenciamento.
3. Importe a matriz XLSX/XLSM (ou CSV simples). Confira as cartelas na etapa 3.
4. Escolha tamanho e organização da matriz e use **Sortear** ou **Projetar**.
5. Use **Aluno** no topo para uma visualização limpa e **Professor** para recuperar os controles.

**Atenção:** XLSM é lido apenas como dados; macros VBA não são executadas. CSV contém somente uma tabela por arquivo. O modo de visualização não altera a ordem do sorteio.

## Estrutura do pacote

- index.html, styles.css, fullscreen.css, winners.css, management.css, v9.css
- app.js, logic.js, v9.js, vendor/jszip.min.js (licença incluída)
- modelos de planilhas e arquivos demonstrativos
- Versão HTML único separada para abertura direta no navegador.


## V9.1 — Correções de importação e orientação
- O arquivo completo **Cartelas_10_Participantes_Preenchidas_Sem_Repeticao.xlsx** contém Matriz, Dicionário e Digitação: pode ser selecionado em qualquer upload, carregando 30 pedras e 10 cartelas simultaneamente.
- A planilha **Matriz_15_Estados_e_Capitais_Bingo.xlsx** contém só a matriz; depois, importe as cartelas separadamente.
- Quando um arquivo só de cartelas for inserido na área da matriz, a aplicação identifica o tipo: se corresponder à matriz atual importa somente as cartelas; caso contrário explica qual matriz precisa ser carregada primeiro.
- Falhas passam a deixar uma mensagem persistente no quadro do upload, mostrando o nome do arquivo e o motivo. A sessão anterior não é apagada em caso de erro.
- Códigos gravados como números 1 a 9 no Excel são lidos como 01–09 (Excel e Google Planilhas podem retirar o zero inicial internamente).
- Aceita XLSX, XLSM como dados e CSV. Não executa macros, não aceita XLS antigo.
