# Portfólio Rubens Costa — versão independente (prévia)

Cópia separada do portfólio. Não altera o repositório original e não publica nada em produção.

- `src/index.html` — site inteiro (HTML + CSS + JS, sem dependências além das fontes do Google Fonts).
- `assets/` — imagens reaproveitadas do repositório original (foto do terminal e capturas reais dos projetos).
- `build.py` — gera `dist/` (estático, para Cloudflare Workers) e `preview.html` (arquivo único com imagens embutidas).
- `wrangler.jsonc` — Workers Static Assets apontando para `./dist`.

## Rodar localmente
    python3 build.py
    npx wrangler dev        # serve ./dist

## Publicar (quando quiser)
    python3 build.py && npx wrangler deploy

Rotas internas usam hash (`#performance-operacional`, `#sobre`...), então não exigem configuração de servidor.
