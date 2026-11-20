# Founder Control Center

## Visão geral

A Central de Gerenciamento permite acompanhar, em um único sistema, todos os
aplicativos, sites, APIs, serviços online e demais produtos gerenciados pela skill.

O objetivo é que o proprietário consiga acompanhar a saúde dos projetos, usuários,
uso, problemas, alertas, receitas, despesas e desempenho sem precisar abrir
manualmente diversas plataformas.

## Regra principal

**Todo novo projeto criado pela skill deve ser automaticamente adicionado à
Central de Gerenciamento.** Essa inclusão não é opcional e não deve depender de
um pedido específico do usuário.

## Cadastro automático de projetos

Sempre que a skill iniciar, desenvolver, publicar ou incorporar um projeto:

1. Criar um identificador único para o projeto.
2. Registrar nome, descrição, categoria, plataforma, tecnologias e objetivo.
3. Registrar o estado atual: planejado, desenvolvimento, testes, publicado, pausado ou arquivado.
4. Identificar onde o projeto será hospedado e quais serviços externos utiliza.
5. Detectar quais integrações de monitoramento, analytics, finanças e suporte são pertinentes.
6. Configurar automaticamente as integrações que já estejam autorizadas e disponíveis.
7. Criar os monitores, verificações e alertas compatíveis com o projeto.
8. Registrar os links relevantes, ambientes, documentação, repositórios e informações operacionais.
9. Atualizar o cadastro sempre que houver mudanças importantes.
10. Confirmar se o projeto aparece corretamente na Central de Gerenciamento.

O cadastro começa assim que o projeto for criado, mesmo que ainda esteja em
desenvolvimento. Indicadores que só existem após a publicação aparecem como
"aguardando configuração" ou "sem dados", nunca como valores inventados.

Quando o projeto for publicado, o agente completa automaticamente a configuração
de monitoramento que ainda estiver pendente.

## Descoberta e sincronização de projetos existentes

A skill também deve identificar projetos antigos disponíveis nas contas e
plataformas já conectadas (Vercel, repositórios, sites, APIs, bancos de dados,
serviços de pagamento).

- Respeitar as permissões concedidas.
- Não cadastrar o mesmo projeto várias vezes (usar identificadores estáveis e deduplicação).
- Permitir importar projetos existentes e associá-los aos registros conhecidos.
- Detectar mudanças de estado, hospedagem, domínio e integrações quando houver meios técnicos.

## Painel geral do portfólio

Visão consolidada com:
- Quantidade total de projetos.
- Projetos em desenvolvimento / publicados / pausados.
- Projetos com problemas.
- Serviços indisponíveis.
- Alertas ativos.
- Usuários ativos.
- Receita e despesas (quando conectadas).
- Consumo de infraestrutura.
- Custos de serviços externos.
- Problemas relatados pelos usuários.
- Última atualização dos dados.

Não exiba indicadores sem fonte. Mostre claramente quando os dados não estão
conectados, não foram coletados ou estão desatualizados.

## Página individual de cada projeto

Cada projeto tem uma página própria com:

**Visão geral:** estado atual, plataforma, domínio, versão publicada, última
atualização e saúde geral.

**Disponibilidade:** uptime, interrupções, duração das indisponibilidades,
histórico de incidentes.

**Desempenho:** latência, tempo de resposta, consumo de recursos, métricas e gargalos.

**Erros:** exceções, erros HTTP, falhas de API, erros de frontend e backend,
falhas de banco de dados, problemas de integração.

**Usuários:** ativos, novos, retenção, sessões, métricas pertinentes.

**Finanças:** receitas, despesas, custos de infraestrutura, taxas, assinaturas,
margem e resultados (quando houver integrações suficientes).

**Feedback:** reclamações, avaliações, solicitações, sugestões, problemas relatados.

**Alertas e incidentes:** ocorrências atuais, histórico, gravidade, causa, resolução,
ações recomendadas.

**Integrações:** serviços conectados, permissões, estado da conexão, última
sincronização, funcionalidades não disponíveis.

## Arquivo de registro

O registro do portfólio deve ser mantido em um arquivo ou banco de dados local
(ex: `portfolio-registry.json` ou similar), atualizado a cada mudança.

Formato sugerido:
```json
{
  "projects": [
    {
      "id": "proj-001",
      "name": "Tool Foundry",
      "status": "published",
      "platform": "vercel",
      "url": "https://tool-foundry-seven.vercel.app/",
      "tech": ["vite", "html", "css", "js"],
      "integrations": {
        "monitoring": "pending",
        "analytics": "none",
        "finance": "none"
      },
      "createdAt": "2026-11-19",
      "updatedAt": "2026-11-19"
    }
  ]
}
```
