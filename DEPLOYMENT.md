# Deployment — Tool Foundry

Fluxo permanente de build, validação e publicação do catálogo e das skills
`autonomous-product-founder` e `site-setup-orchestrator`.

## Ambiente oficial

| Item | Valor |
|------|-------|
| Projeto Vercel | `tool-foundry` |
| Project ID | `prj_QoEa5BuMG6Hs2d1i7BqYSCaGHMQE` |
| Time | `slydtx` |
| Produção | `https://tool-foundry-seven.vercel.app/` |
| Catálogo de skills | `https://tool-foundry-seven.vercel.app/skills/` |
| Skill | `https://tool-foundry-seven.vercel.app/skills/autonomous-product-founder/SKILL.md` |
| Skill | `https://tool-foundry-seven.vercel.app/skills/site-setup-orchestrator/SKILL.md` |
| Metadados | `https://tool-foundry-seven.vercel.app/catalog/tools.json` |
| Framework | Vite |
| Build | `npm run build` |
| Saída | `dist` |
| Node.js | 24.x |

Não criar outro projeto Vercel. Não publicar em npm ou GitHub sem autorização
explícita. Não comprar domínios nem contratar serviços pagos.

## Estrutura

```text
index.html                  # entrada Vite da homepage
install.html                # entrada Vite do guia de instalação
public/                     # copiado verbatim para dist/
├── catalog/tools.json      # registro canônico de ferramentas
├── skills/index.json       # índice do catálogo HTTP do OpenCode
├── skills/autonomous-product-founder/SKILL.md
├── skills/site-setup-orchestrator/SKILL.md
├── prompts/                # prompt universal de build
├── schemas/                # JSON Schema do registro
└── templates/              # templates de repositório e integração
tests/static.mjs            # validação estática do dist
vite.config.ts              # build multi-página
```

Os arquivos em `dist/` são gerados. Nunca editar `dist/` manualmente.

## Fluxo padrão

1. **Inspecionar** — `git status`, `git log --oneline -5`.
2. **Editar a fonte** — `index.html`, `install.html` ou arquivos em `public/`.
3. **Versionar as skills** — se um `SKILL.md` mudou, incrementar a versão da
   skill afetada em:
   - `public/skills/index.json`
   - `public/catalog/tools.json`
   - superfícies públicas (`index.html` e `public/README.md`)
   - `CHANGELOG.md` da skill (`autonomous-product-founder/CHANGELOG.md` ou
     `site-setup-orchestrator/CHANGELOG.md`)
4. **Instalar dependências** — `npm install` (somente quando necessário).
5. **Buildar** — `npm run build`.
6. **Validar estático** — `node tests/static.mjs` (todos os checks; exige 0 FAIL).
7. **Preview local** — `npm run preview -- --port 4173` e testar no navegador.
8. **Preview Vercel** — `vercel deploy --yes` e guardar a URL retornada.
9. **Testar o preview** — HTTP 200 em todas as rotas, console sem erros,
   filtros, busca, gerador de prompt e troca de modo do guia.
10. **Promover** — `vercel promote <preview-url> --yes`.
11. **Verificar produção** — repetir os testes em
    `https://tool-foundry-seven.vercel.app/` com cache-buster (`?v=<timestamp>`).
12. **Commitar** — `git add -A && git commit -m "..."`.

## Comandos úteis

```powershell
npm run build
node tests/static.mjs
npm run preview -- --port 4173

vercel deploy --yes
vercel promote https://<preview>.vercel.app --yes
vercel ls tool-foundry
vercel inspect https://tool-foundry-seven.vercel.app
```

## Checklist de validação

- [ ] `dist/index.html` e `dist/install.html` existem.
- [ ] `dist/skills/index.json`, `dist/catalog/tools.json` e o schema são JSON válido.
- [ ] `SKILL.md` começa com `---` e declara `name` e `description`.
- [ ] A versão de cada skill em `index.json`, `tools.json`, homepage,
      `README.md` e `SKILL.md` coincide.
- [ ] Nenhuma URL `appdeploy.ai` permanece em `dist/`.
- [ ] Todos os links locais resolvem.
- [ ] `/skills/` serve o `index.json` com `application/json`.
- [ ] Console do navegador sem erros; catálogo carrega com a versão correta.
- [ ] Guia de instalação alterna entre modo manual e assistido por IA.

## Cache

Os arquivos estáticos saem com `Cache-Control: public, must-revalidate, max-age=0`.
Após promover, a primeira requisição pode receber uma cópia em cache do CDN.
Use `?v=<timestamp>` para confirmar o conteúdo novo. O incremento de versão em
`index.json` também força o OpenCode a atualizar o cache da skill.

## Rollback

```powershell
vercel ls tool-foundry
vercel promote https://<deployment-anterior>.vercel.app --yes
```

O promote é reversível: o deployment anterior continua disponível na lista.
Também é possível reverter pelo painel da Vercel em **Deployments → Promote**.

## Configuração do OpenCode

A configuração global `~/.config/opencode/opencode.json` usa:

```json
{
  "skills": [
    "https://tool-foundry-seven.vercel.app/skills/",
    "./skills"
  ]
}
```

O catálogo HTTP é resolvido como `<base>/index.json` e os arquivos como
`<base>/<nome-da-skill>/<arquivo>`. A entrada local `./skills` tem precedência apenas para
skills efetivamente presentes nesse diretório. Este worktree não contém
`skills/site-setup-orchestrator`: a fonte está em `public/skills/site-setup-orchestrator` e se
torna `dist/skills/site-setup-orchestrator` no build. Para esta skill, portanto, vale o catálogo
da Vercel/após o build; não implicar uma cópia local ausente.

## Segurança

- `.env.local`, tokens e credenciais nunca entram no Git nem em `public/`.
- O deploy usa a sessão autenticada da Vercel CLI; nenhum token é colado em chat.
- Aprovações necessárias: publicar em npm/GitHub, comprar domínio, criar recurso
  pago ou alterar DNS.
