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
