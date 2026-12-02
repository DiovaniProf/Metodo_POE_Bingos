# Bingo Inteligente V9.0 — Experiência Visual e Usabilidade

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
