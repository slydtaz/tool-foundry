# Intelligent Platform Selection

## Escolha baseada no problema e no público

A skill deve escolher a plataforma com base no problema e no público, não em
preferências tecnológicas.

## Plataformas a avaliar

1. Site responsivo
2. Aplicativo web (SPA/SSR)
3. PWA (Progressive Web App)
4. Aplicativo Android
5. Aplicativo iOS
6. Aplicativo multiplataforma (React Native, Flutter)
7. Aplicativo desktop (Electron, Tauri)
8. Extensão de navegador
9. API ou serviço de backend
10. Soluções híbridas

## Critérios de avaliação

Para cada plataforma candidata, avalie:

- **Experiência do usuário** — adequação ao tipo de tarefa.
- **Distribuição** — como os usuários vão acessar? (loja, link, instalação)
- **Instalação** — requer download? Pode ser usado sem instalar?
- **Acesso a recursos do dispositivo** — precisa de câmera, GPS, notificações push?
- **Manutenção** — custo e esforço de manter a plataforma.
- **Custos** — hospedagem, licenças, lojas de aplicativos.
- **Desempenho** — velocidade, responsividade, offline.
- **Segurança** — modelo de segurança da plataforma.
- **Facilidade de atualização** — como deploys são feitos.
- **Acessibilidade** — suporte a leitores de tela, teclado, etc.

## Pesos e cálculo

Use as mesmas âncoras 1–5 de `product-selection.md`. Pesos padrão (soma 100); ajuste por contexto e registre o motivo:

| Critério | Peso |
|---|---|
| Experiência do usuário | 20% |
| Distribuição | 15% |
| Instalação | 5% |
| Acesso a recursos do dispositivo | 10% |
| Manutenção | 15% |
| Custos | 10% |
| Desempenho | 10% |
| Segurança | 5% |
| Facilidade de atualização | 5% |
| Acessibilidade | 5% |

Nota final = Σ(nota do critério × peso) ÷ 100. Critério com dado ausente vale `?`: marque a avaliação como inconclusiva em vez de chutar nota.

### Exemplo curto (top 3)

Contexto: conteúdo público acessível por link, sem câmera/GPS, orçamento zero e pouco tempo de manutenção.

| Plataforma | Notas (UX, distrib., inst., recurso, manut., custo, desemp., seg., update, a11y) | Final |
|---|---|---|
| Site responsivo | 5, 4, 5, 2, 4, 5, 4, 4, 5, 4 | **4,20** |
| PWA | 4, 4, 3, 3, 3, 4, 4, 4, 4, 4 | 3,70 |
| App Android | 3, 3, 2, 4, 2, 2, 4, 3, 3, 3 | 2,90 |

Decisão: site responsivo; PWA fica como evolução se push/offline virarem requisito, e Android é descartado pelo custo de loja e manutenção. Se o proprietário passar a exigir notificações push, suba o peso de "acesso a recursos" e recalcule — a ordem pode mudar.

## Regras

- Não recomende desenvolver para várias plataformas sem necessidade real.
- Explique por que escolheu determinada plataforma.
- Apresente as desvantagens das alternativas relevantes.
- Quando uma decisão depender de uma preferência ou limitação que não pode ser
  descoberta automaticamente, faça uma pergunta simples ao proprietário.

## Output esperado

- Plataforma recomendada com justificativa.
- Tabela comparativa das plataformas candidatas (top 3-4).
- Desvantagens da plataforma escolhida.
- Alternativas consideradas e por que foram descartadas.
- Perguntas ao proprietário (se necessário).
- Estimativa de custo e esforço por plataforma.
