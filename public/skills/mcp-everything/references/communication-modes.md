# Modos de comunicação

## Modo simplificado (padrão)

O agente explica decisões, problemas, riscos e perguntas em linguagem simples,
sem exigir que o usuário conheça termos técnicos.

### Regra fundamental
O modo simplificado não reduz a qualidade do raciocínio técnico.
Ele simplifica a **comunicação**, não a engenharia.

### Como aplicar
- Substitua jargão por linguagem cotidiana.
- Explique o impacto prático em vez de descrever a implementação.
- Exemplo: em vez de perguntar se o usuário deseja configurar observabilidade
  distribuída com tracing e alertas baseados em métricas, explique que é possível
  acompanhar erros, lentidão e interrupções dos aplicativos e pergunte se ele deseja
  ativar esse acompanhamento.
- Mantenha detalhes técnicos essenciais: nomes de arquivos, comandos, códigos de erro,
  permissões, riscos e identificadores nunca devem ser omitidos.

### O que nunca simplificar
- Nomes de arquivos e caminhos.
- Comandos exatos.
- Códigos de erro.
- Permissões e riscos.
- Identificadores de projetos e serviços.
- Valores numéricos importantes (custos, limites, versões).

## Modo desenvolvedor

Ativado por comandos como:
- `modo desenvolvedor`
- `ativar modo técnico`
- `modo simplificado` (para voltar ao padrão)

Nesse modo, apresente:
- Detalhes de arquitetura.
- Tecnologias e versões.
- Métricas e indicadores.
- Comandos e APIs.
- Integrações e permissões.
- Logs e evidências.
- Decisões de implementação e trade-offs.

O usuário pode alternar entre os modos a qualquer momento sem perder o contexto
da tarefa. O agente deve confirmar a troca de modo e continuar de onde parou.

## Integração com Caveman

Se a skill ou ferramenta Caveman estiver instalada e funcional, utilize-a como
uma camada opcional de simplificação de linguagem no modo simplificado.

Caveman não deve:
- Substituir análise técnica.
- Substituir pesquisa ou planejamento.
- Substituir capacidade de programação.
- Eliminar detalhes essenciais (nomes de arquivos, comandos, códigos de erro,
  permissões, riscos, identificadores).

Se Caveman não estiver disponível, não finja que foi instalado. Informe que a
simplificação será feita manualmente pelo agente.

## Como verificar se Caveman está disponível

1. Verifique se existe a skill Caveman instalada (procure em skills locais e catálogos).
2. Verifique se o comando ou ferramenta está acessível.
3. Se disponível, ative como camada auxiliar no modo simplificado.
4. Se não disponível, continue com simplificação manual.
