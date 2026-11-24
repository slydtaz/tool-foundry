# Acessibilidade e SEO

## Acessibilidade (a11y)

### Princípios WCAG 2.2
- **Perceptível:** conteúdo disponível para múltiplos sentidos.
- **Operável:** interface navegável por teclado e tecnologias assistivas.
- **Compreensível:** conteúdo e interface claros e previsíveis.
- **Robusto:** compatível com tecnologias assistivas atuais e futuras.

### Checklist mínimo
- Contraste de cor adequado (4.5:1 para texto normal, 3:1 para texto grande).
- Navegação por teclado (Tab, Enter, Escape, setas).
- Labels em formulários (aria-label ou label associado).
- Alt text em imagens.
- Semântica HTML correta (headings, landmarks, lists).
- Focus visible (indicador de foco visível).
- Sem conteúdo que pisca mais de 3 vezes por segundo.
- Texto redimensionável até 200% sem perda de funcionalidade.

### Regras extras do projeto publicado

- Alvos de toque com pelo menos 44 px e indicador de foco sempre visível.
- Conteúdo permanece legível quando animações são desligadas.
- Contraste mínimo de 4,5:1 para texto normal (3:1 para texto grande).
- Não esconder texto atrás de interação sem alternativa acessível.

### Testes
- Lighthouse (accessibility score).
- axe-core ou similar.
- Navegação manual por teclado.
- Leitor de tela (NVDA, VoiceOver, TalkBack).

## SEO (Search Engine Optimization)

### Checklist mínimo
- Title tag único e descritivo (< 60 caracteres).
- Meta description (< 160 caracteres).
- Headings hierárquicos (H1 → H2 → H3).
- URLs limpas e descritivas.
- Sitemap XML.
- robots.txt.
- Canonical tags.
- Open Graph e Twitter Cards.
- Performance (Core Web Vitals: LCP, INP, CLS).
- Mobile-friendly.
- HTTPS.
- Structured data (JSON-LD) quando aplicável.

### Verificação em produção (evidência, não intenção)

- Confirme no HTML publicado: canonical, `hreflang`, tag do contêiner informado
  pelo proprietário e aviso de tradução automática, quando houver.
- Não invente `gtm.start`, `<noscript>` ou pageview extra: use exatamente o
  contêiner fornecido. IDs que aparecem só no contêiner não devem ser
  creditados ao código do site.
- Sitemap: conferir contagem de `<loc>`/`hreflang`, ausência de erros e data da
  última leitura pelo buscador. "Submetido" ≠ "indexado" ≠ "com tráfego".
- Folha XSL local pode ser ignorada por navegadores que removem XSLT; isso não
  invalida o XML para o buscador. Registre a limitação em vez de prometer
  visualização em todo navegador.
- Antes de criar propriedade em ferramenta externa, liste as existentes e
  verifique permissão/propriedade já cadastrada.

### Regras
- Não use técnicas de black-hat SEO (keyword stuffing, cloaking, link farms).
- Não prometa rankings garantidos.
- SEO é um processo contínuo, não uma configuração única.
- Priorize experiência do usuário sobre otimização para buscadores.
- Meça resultados com Search Console e analytics.

## Comandos e limiares observáveis

Substitua `<url>` pela URL real. Execute na build publicada, não só local.

```bash
npx @axe-core/cli <url> --exit                       # 0 violações
npx lighthouse <url> --only-categories=accessibility,seo \
  --output=json --output-path=./lighthouse.json --chrome-flags="--headless"
curl -sS <url>/sitemap.xml -o sitemap.xml
```

| Item | Limiar observável | Onde conferir |
|---|---|---|
| Contraste | ≥ 4,5:1 em texto normal (≥ 3:1 em texto grande ≥ 24 px ou 18 px negrito) | axe `color-contrast`; saída do Lighthouse |
| Alvos de toque | ≥ 44 × 44 px em links/botões tocáveis, com espaçamento que evite sobreposição | DevTools + inspeção do CSS (axe `target-size`) |
| Foco visível | 100% dos elementos interativos com indicador visível ao navegar por Tab; nenhum `outline: none` sem substituto | Navegação manual por teclado + axe |
| Sitemap | 0 erros: XML bem formado, `<loc>` absoluto e HTTP 200, sem URLs 4xx/5xx ou bloqueadas por `robots.txt` | Arquivo baixado + Search Console |
| Canonical | 1 tag por página, URL absoluta e auto-referente, HTTP 200, sem conflito com `hreflang` | HTML publicado + Lighthouse SEO |
| Navegação por teclado | 0 armadilhas de foco; Tab/Enter/Escape/setas operam todos os controles | Teste manual registrado |

"Score ≥ 90" no Lighthouse **não** substitui os limiares acima: um item crítico pode passar com nota alta. Anexe o JSON do Lighthouse e a saída do axe ao relatório.

## Critério de saída

Todos os limiares da tabela atendidos na URL publicada, com saída dos comandos anexada; teste manual de teclado e leitor de tela executados; canonical e sitemap verificados no HTML/XML reais (não no código-fonte local). Qualquer limiar não medido torna o item `Inconclusivo`, nunca `Aprovado`.

## Registro

```text
URL avaliada: <url> | Data/hora: <ISO-8601> | Commit/deploy: <id>
axe: <comando> → violações: <n> (lista dos IDs)
Lighthouse: <comando> → accessibility: <n> | SEO: <n> | arquivo: <caminho>
Contraste mínimo medido: <ratio> | Alvos ≥44px: <sim/não> | Foco visível: <sim/não>
Sitemap: <n> URLs, <n> erros | Canonical: <válido/inválido — motivo>
Teclado/leitor de tela: <ferramenta> → <resultado>
Estado: <Aprovado | Inconclusivo | Reprovado — ...>
```
