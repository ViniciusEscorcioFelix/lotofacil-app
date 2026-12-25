# Lotofácil Analytics & Gerador Inteligente

Aplicação web estática estruturada sobre o esquema `contest_results` (`contest_number`, `contest`, `date`, `drawn_values`) para análise estatística, fechamento de ciclo, geração de palpites filtrados e sincronização de resultados da Lotofácil.

## Estrutura do Projeto

- `src/App.jsx` — Interface completa (Dashboard Estatístico, Gerador com Volante 5x5 e Gestor de Base `contest_results`).
- `public/historico.json` — Base histórica inicial no esquema exato da tabela SQLite.
- `scripts/atualizar-lotofacil.mjs` — Script Node nativo para baixar novos concursos automaticamente.
- `.github/workflows/deploy.yml` — Publicação automática no GitHub Pages.
- `.github/workflows/sync-resultados.yml` — Agendamento diário para atualizar `public/historico.json`.
