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

## Eventos por fase (mínimo observável)

| Fase | Evento que dispara | Estado escrito na Central | Verificação |
|---|---|---|---|
| Pesquisa | `idea.created` | Ideia registrada, sem produto publicado | 1 registro com o `id` da ideia |
| Planejamento | `project.planned` | Projeto + indicadores definidos | Indicadores presentes no registro |
| Desenvolvimento | `build.succeeded` | Ambiente, tech stack e integrações | Build com saída salva |
| Testes | `tests.passed` | Monitoramento/logs/erros validados | Comando de teste + saída |
| Publicação | `deploy.succeeded` | URLs, alertas e métricas ativos | Monitor externo respondeu |
| Operação | `metrics.sync` (diário) | Saúde, usuários, custos, receita, feedback | `lastSyncAt` atualizado |
| Evolução | `version.released` / `incident.closed` | Versão, incidente, decisão | ID da versão no registro |
| Pausa/encerramento | `project.archived` | Estado alterado, monitores desnecessários desativados, histórico preservado | Nenhum alerta ativo para o projeto |

## Idempotência e fallback

- **Chave de dedupe:** use `<projeto>:<fase>:<id-do-evento>` (ex.: `proj-001:deploy:dpl_abc123`). Antes de gravar, consulte a chave; se existir, atualize o registro existente em vez de criar outro. A chave deve ser estável entre tentativas.
- **Sem hook do host:** se não houver hook, webhook ou API disponível, use uma rotina explícita (script agendado ou comando manual no fim da fase) que leia o estado real e aplique a mesma chave de dedupe. Registre o modo usado: `automático` ou `manual`.
- Nunca substitua a verificação por "o agente lembrou de atualizar". Se o evento não pôde ser disparado, marque a etapa como `Bloqueado` e diga qual mecanismo falta.

## Critério de saída

Para cada fase implementada: (1) o evento da tabela disparou ou o fallback manual foi executado; (2) a chave de dedupe aparece no registro; (3) executar o mesmo evento duas vezes produziu **um** registro e nenhum monitor duplicado; (4) a verificação da tabela foi observada; (5) modo `automático`/`manual` está registrado.

## Registro

```text
Projeto: <id> | Fase: <nome> | Evento: <nome da tabela>
Chave de dedupe: <projeto:fase:id-do-evento>
Modo: <automático | manual> — mecanismo: <hook/webhook/API/script/manual>
Verificação observada: <comando/consulta + saída>
Execução repetida: <sim/não> — registros após repetição: <n>
Estado: <Aprovado | Bloqueado — falta ...> — data: <YYYY-MM-DD>
```
