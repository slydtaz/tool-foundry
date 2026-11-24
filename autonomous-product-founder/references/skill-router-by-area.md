# Router de skills por área — escolher pouco, escolher com fonte

Use na Fase 1 (descoberta) e na Fase 5 (manifesto de ferramentas). Objetivo:
montar um stack por área do produto sem instalar tudo e sem confundir
popularidade com qualidade.

Consultado em **2026-11-24** no leaderboard `skills.sh` e na CLI `npx skills`.
Números são contagem de instalações no dia da consulta, não auditoria.
`n/d` = não consultado; nunca substitua por estimativa. Contagens conferidas novamente no leaderboard ao vivo em 2026-11-24 (consulta final); valores que mudaram no dia foram atualizados.

## Regra de seleção

1. No máximo **uma skill primária + uma de suporte por área, por fase**.
2. Toda entrada registra: área, sinal de acionamento, fonte
   (`owner/repo@skill`), contagem com data, licença, gate de saída e
   alternativa sem instalar.
3. Antes de instalar, rode `npx skills add <owner/repo> -l` para listar e
   leia o `SKILL.md` + scripts do repositório. `npx skills use <owner/repo>@<skill>`
   mostra o prompt sem instalar.
4. Instale em escopo de **projeto** por padrão. Remova o que não foi usado em
   duas fases consecutivas.
5. Se não houver skill verificada para a área, use ferramenta/CLI gratuita com
   licença confirmada no repositório oficial e registro a limitação.

## Stacks por área

| Área | Sinal de acionamento | Skill primária (fonte; instalações em 2026-11-24) | Suporte / alternativa sem instalar | Gate de saída |
|---|---|---|---|---|
| Produto e estratégia | ideia nova, motivo do fundador, GO/PIVOT/STOP | `autonomous-product-founder` (Tool Foundry; n/d) | `find-skills` (vercel-labs/skills; 4,5M); `brainstorming` (obra/superpowers; 441,6K) | Motive audit + 3 substitutos reais com URL/data antes do código |
| Design visual e UI | página, componente, redesign, "sem graça" | `frontend-design` (anthropics/skills; 1,2M) | `impeccable` (pbakaus/impeccable; 432,5K); `ui-ux-pro-max` (nextlevelbuilder; 470,1K); `web-design-guidelines` (vercel-labs/agent-skills; 902,1K); `modern-web-guidance` (local) | 3 versões quando houver dúvida, screenshot inspecionado, tokens e contraste medidos |
| Acessibilidade | teclado, leitor de tela, WCAG | `accessibility` (addyosmani/web-quality-skills; 73,9K) | `accessibility` (local); `modern-web-guidance` (local) | foco visível, alvos ≥44 px, contraste ≥4,5:1, conteúdo com movimento off |
| Performance web | CWV, LCP/INP/CLS, animação pesada | `vercel-react-best-practices` (vercel-labs/agent-skills; 930,2K) | `animation-performance` (emilkowalski; n/d); `convex-performance-audit` (convex; n/d) | medição real em preview; sem benchmark inventado |
| Backend e API | endpoint, contrato, auth, limite entre módulos | `api-and-interface-design` (local; n/d) | `senior-backend` (local; n/d); `supabase-postgres-best-practices` (supabase; 497,1K) | contrato versionado, autorização no servidor, erro documentado |
| Banco de dados | schema, migração, RLS, query | `prisma-database-setup` (prisma/skills; 446,0K) | `supabase` (supabase/agent-skills; 374,6K) | migração reversível, RLS testado, backup antes de aplicar |
| Segurança | revisão de código, CI, prompt injection | `security-audit` (local; n/d) | `agentic-actions-auditor` (local; n/d); `cloudflare-security-audit` (local; n/d); `code-review` (mattpocock; 932,7K) | 0 achados críticos sem plano de correção antes de deploy |
| Privacidade e LGPD | dados pessoais, consentimento, menores | `security-privacy.md` (módulo local) | `gdpr-ccpa-privacy-auditor` (jorgealves; n/d — adoção baixa, auditar antes de usar) | ledger de fontes, consentimento por finalidade, retirada testada |
| Testes e QA | bug, feature, toggle, regressão | `test-driven-development` (obra/superpowers; 291,2K) | `verification-before-completion` (local); `agent-browser` (vercel-labs; 1,7M); `systematic-debugging` (obra; 346,8K) | mapa requisito→teste, RED/GREEN registrado, saída completa lida |
| SEO e descoberta | indexação, sitemap, canonical, hreflang | `seo-audit` (coreyhaines31; 265,1K) | `accessibility-seo.md` (módulo local); `ai-seo` (coreyhaines31; n/d) | Search Console real, 0 erros de sitemap, nenhuma propriedade duplicada |
| Analytics e crescimento | métrica, funil, experimento | `analytics` (coreyhaines31; 102,1K) | `add-analytics-instrumentation` (amplitude; n/d); `growth-metrics.md` (módulo local) | dado consentido, linha de base real, sem A/B sem potência |
| Leitura e conversão de arquivos | PDF, DOCX, XLSX, imagem, CSV, OCR | `pdf` (anthropics/skills; 236,6K) | `docx` (224,9K), `xlsx` (205,1K), `convert-documents-to-markdown` (firecrawl/anydoc; 14,1K), `pdf-converter` (tanis90; 9,8K), `PDF OCR Extraction` (claude-office-skills; 6K), `liteparse` (run-llama; 4,3K), `mineru` (opendatalab; 2,1K), `file-conversion` (wshobson/agents; 3,7K) | arquivo real de teste, 0 perda de conteúdo, sem upload sem consentimento |
| Imagem e vídeo | crop, resize, encode, motion | `image-manipulation-image-magick` (github/awesome-copilot; 9,8K) | `remotion-best-practices` (remotion-dev; 907,9K) | direito de uso confirmado, output inspecionado, tamanho medido |
| Documentação | README, ADR, changelog, guia | `documentation-writer` (github/awesome-copilot; n/d) | `documentation-writer` (local); `skill-creator` (anthropics; 441,7K) | Diátaxis aplicado, exemplo executável, links resolvidos |
| Deploy e observabilidade | preview, promote, alerta, erro | `service-hub-connector` (local; n/d) | `access-protected-vercel-deployment` (vercel; n/d); `expo-deployment` (expo; n/d) | preview verificado antes do promote, rollback documentado, ID do deploy registrado |
| Eficiência de tokens | saída ruidosa, custo de contexto | `rtk` (local; n/d) | `caveman` (juliusbrussee; 646,5K) | `rtk --version` + smoke test antes de adotar; nunca instalar só porque está no ranking |

## Ferramentas gratuitas de leitura e conversão

Use quando o produto lê arquivos do usuário. Confirmar licença no repositório
oficial no momento da adoção; "gratuito" não significa "sem obrigação de
licença" e não autoriza upload de arquivo privado sem consentimento.

| Ferramenta | Uso típico | Licença / fonte |
|---|---|---|
| LibreOffice (modo `--headless --convert-to`) | DOCX/ODT/PPT/XLS → PDF e outros | MPL 2.0 — https://www.libreoffice.org/ |
| Poppler `pdftotext` | extrair texto de PDF, sem render | GPL conforme build — https://poppler.freedesktop.org/ |
| PDF.js (`pdfjs-dist`) | ler e renderizar PDF no navegador | Apache-2.0 — https://mozilla.github.io/pdf.js/ |
| pdf-lib | criar e editar PDF no cliente | MIT — https://pdf-lib.js.org/ |
| Mammoth | DOCX → HTML semântico | BSD — https://github.com/microsoft/mammoth |
| SheetJS (`xlsx`) | ler/escrever XLSX e CSV | Apache-2.0 na edição community — https://sheetjs.com/ |
| sharp | redimensionar e converter imagens | Apache-2.0 — https://sharp.pixelplumbing.com/ |
| Tesseract OCR | OCR de imagem e PDF digitalizado | Apache-2.0 — https://github.com/tesseract-ocr/tesseract |
| MarkItDown | documentos → Markdown para leitura | MIT — https://github.com/microsoft/markitdown |
| Apache Tika | detecção e extração de muitos formatos | Apache-2.0 — https://tika.apache.org/ |
| qpdf | mesclar/dividir/linearizar PDF sem perda | Apache-2.0 — https://qpdf.sourceforge.io/ |
| pandoc | conversão entre formatos de documento | MIT — https://pandoc.org/ |
| ImageMagick | conversão e manipulação de imagem | Apache-2.0 (v7) — https://imagemagick.org/ |
| ffmpeg | áudio e vídeo | LGPL/GPL conforme build — https://ffmpeg.org/ |
| csvkit | inspecionar, validar e converter CSV | MIT — https://csvkit.readthedocs.io/ |

**Gate de privacidade:** arquivo do usuário é dado pessoal em potencial.
Processe localmente quando possível; se houver envio a serviço externo,
declare finalidade, controlador/processador, retenção e consentimento antes da
primeira conversão. Nunca use o arquivo de teste do usuário como exemplo público.

## Critério de saída

Registre no manifesto de ferramentas: área, skill escolhida, fonte, data da
contagem, licença, por que foi escolhida, alternativa descartada, gate de saída
e data em que foi efetivamente usada. Se uma skill foi instalada e não usada em
duas fases, remova-a e registre o motivo. Popularidade sozinha nunca é critério
de aprovação.
