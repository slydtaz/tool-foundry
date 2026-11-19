# Release Report — Tool Foundry / autonomous-product-founder 0.1.0-alpha.2

**Data:** 2026-11-19  
**Status:** publicado em produção na Vercel  
**Versão da skill:** `0.1.0-alpha.2`

## URLs oficiais

| Recurso | URL |
|---------|-----|
| Site | https://tool-foundry-seven.vercel.app/ |
| Guia de instalação | https://tool-foundry-seven.vercel.app/install.html |
| Catálogo HTTP | https://tool-foundry-seven.vercel.app/skills/ |
| Skill | https://tool-foundry-seven.vercel.app/skills/autonomous-product-founder/SKILL.md |
| Registro | https://tool-foundry-seven.vercel.app/catalog/tools.json |

## Deployments

| Ambiente | Deployment | URL |
|----------|------------|-----|
| Preview testado | `dpl_6v7sTMDz75kzoCuu39SJADRz6RPN` | https://tool-foundry-isdc7z5nk-slydtx.vercel.app |
| Produção promovida | `dpl_ExizXvkShCMov54beNipVpmady7e` | https://tool-foundry-fycjm9ktw-slydtx.vercel.app |

O alias de produção `tool-foundry-seven.vercel.app` aponta para o deployment
promovido. Projeto: `prj_QoEa5BuMG6Hs2d1i7BqYSCaGHMQE` (time `slydtx`).

## O que mudou

- `SKILL.md` limpo: o cabeçalho de captura foi removido e o arquivo agora começa
  com frontmatter YAML válido (`name`, `description`, `metadata.opencode/autoinvoke`).
- Origem AppDeploy substituída pela URL oficial da Vercel.
- Versão incrementada para `0.1.0-alpha.2` em `index.json`, `tools.json`,
  homepage, README e CHANGELOG para forçar o refresh do cache do OpenCode.
- Estrutura Vite corrigida: `index.html` e `install.html` na raiz, build
  multi-página, assets estáticos em `public/`.
- `tests/static.mjs` criado com 24 verificações.
- `DEPLOYMENT.md` criado com o fluxo permanente e rollback.
- Configuração global `~/.config/opencode/opencode.json` atualizada: a URL do
  catálogo agora é `https://tool-foundry-seven.vercel.app/skills/`.

## Evidências de validação

### Build

```text
vite v5.4.21 building for production...
✓ 4 modules transformed.
dist/index.html    30.19 kB
dist/install.html  37.58 kB
✓ built in 377ms
```

### Testes estáticos

```text
24 checks: 24 PASS, 0 FAIL, 0 WARN
```

Cobrem existência de arquivos, JSON válido, frontmatter, consistência de versão,
ausência de `appdeploy.ai`, links locais, URL do catálogo e loader da homepage.

### HTTP em produção

```text
200 /                                                       text/html
200 /install.html                                           text/html
200 /catalog/tools.json                                     application/json
200 /skills/index.json                                      application/json
200 /skills/autonomous-product-founder/SKILL.md             text/markdown
200 /README.md                                              text/markdown
200 /prompts/tool-builder-lifecycle.md                      text/markdown
200 /schemas/tool-entry.schema.json                         application/json
200 /templates/repository-layout.md                         text/markdown
200 /templates/integration-request.md                       text/markdown
200 /skills/                                                application/json
```

HEAD também retorna 200 para `/`, `/skills/index.json` e o `SKILL.md`.

### Navegador

- Homepage de produção: console sem erros; catálogo carregado; 1 artefato;
  card exibindo `v0.1.0-alpha.2`.
- Filtros: `MCPs` esvazia a lista; `All` restaura; busca por `founder` encontra
  1 card; busca por `zzzz` mostra o estado vazio.
- Gerador de prompt: substitui `{{USER_REQUEST}}`, sem placeholder restante.
- Guia de instalação: 9 artigos, 28 botões de cópia; alternância manual/IA
  exibe 9 painéis do modo escolhido; botão de cópia muda para `Copied`.
- `/skills/index.json` servido em produção retorna `0.1.0-alpha.2`.

## Pendências

- Testes comportamentais T02–T20 e F6–F7 exigem uma sessão nova do OpenCode com
  interação real de usuário. Permanecem como a única pendência de validação.

## Rollback

```powershell
vercel ls tool-foundry
vercel promote https://<deployment-anterior>.vercel.app --yes
```

Nenhum segredo, token ou credencial foi exposto. Nenhum recurso pago foi criado.
