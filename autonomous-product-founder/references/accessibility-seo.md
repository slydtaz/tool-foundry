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

### Regras
- Não use técnicas de black-hat SEO (keyword stuffing, cloaking, link farms).
- Não prometa rankings garantidos.
- SEO é um processo contínuo, não uma configuração única.
- Priorize experiência do usuário sobre otimização para buscadores.
- Meça resultados com Search Console e analytics.
