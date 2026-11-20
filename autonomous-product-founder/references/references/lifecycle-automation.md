# Automação do ciclo de vida e eventos

## Integração com as fases da skill

A Central de Gerenciamento deve acompanhar o ciclo de vida inteiro dos produtos:

- **Pesquisa:** registre novas oportunidades como ideias, sem tratá-las como produtos publicados.
- **Planejamento:** crie o registro do projeto e defina quais indicadores serão necessários.
- **Desenvolvimento:** registre o ambiente, tecnologias, serviços e integrações.
- **Testes:** verifique se monitoramento, logs e tratamento de erros estão funcionando.
- **Publicação:** configure verificações de disponibilidade, alertas e métricas relevantes.
- **Operação:** acompanhe saúde, usuários, custos, receita e feedback.
- **Evolução:** registre mudanças de versão, incidentes, melhorias e decisões.
- **Pausado ou encerrado:** atualize o estado, desative monitores desnecessários e preserve o histórico.

O agente não deve esquecer de atualizar a Central após alterações relevantes.

## Automação baseada em eventos

Investigue mecanismos para executar o cadastro e as atualizações sem depender
apenas da memória do agente:

- Hooks de criação de projetos.
- Hooks de deploy.
- Integrações com APIs.
- Webhooks.
- Rotinas de sincronização.
- Arquivo ou banco de dados de registro do portfólio.
- Integrações MCP.
- Workflows e tarefas automatizadas.

Escolha os mecanismos compatíveis com o ambiente real. Se não houver um evento
automático disponível, implemente a alternativa mais confiável possível.

O cadastro deve ser idempotente: repetir uma operação não pode criar cópias ou
duplicar monitores.
