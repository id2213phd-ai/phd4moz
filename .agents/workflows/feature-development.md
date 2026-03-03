---
description: Workflow para implementar novas features no PhD4Moz (adaptação WF-CORE-001)
---

# WF-CORE-001: Feature Development — PhD4Moz

> Workflow para implementar novas funcionalidades de forma estruturada,
> garantindo alinhamento com o DNA do projeto e modelo AHOC.

## Trigger
"implemente [feature]", nova user story, ticket de desenvolvimento

## Pré-condições
- [ ] DNA do projeto lido (`.vibe/project_dna.yaml`)
- [ ] VIBE_INDEX consultado
- [ ] Requisito suficientemente claro

## Etapas

### 1. Capturar e Confirmar Requisito
**Tipo**: Execução + Validação
- Reformular o requisito com palavras próprias
- "Entendo que preciso de X que faz Y quando Z. Correto?"
- **⏸ PAUSA**: Aguardar confirmação humana

### 2. Design de Interfaces
**Tipo**: Execução
- Definir tipos TypeScript e contratos de API
- Verificar schema Supabase existente (`supabase/schema.sql`)
- Nenhum código de implementação ainda

### 3. Decisão Arquitetural
**Tipo**: Decisão + Validação
- Existem 2+ abordagens viáveis?
  - SIM → Apresentar trade-offs → **⏸ PAUSA** para escolha humana
  - NÃO → Documentar racional da abordagem única

### 4. Implementação — Lógica Core
**Tipo**: Execução
- Skills ativadas: `code-generation`, skill de domínio relevante
- Regras de negócio sem I/O
- Seguir convenções: camelCase TS, kebab-case CSS, PascalCase Components

### 5. Implementação — Infraestrutura
**Tipo**: Execução
- Conectar com Supabase (usar patterns de `supabase-data` skill)
- OpenAI se necessário (usar patterns de `ai-orchestrator` skill)
- Tratamento de erros + edge cases

### 6. Geração de Testes
**Tipo**: Execução
- Skill ativada: `test-generation`
- Testes para lógica core
- Verificar que todos passam antes de continuar

### 7. Atualização de Documentação
**Tipo**: Execução
- JSDoc/comentários atualizados
- README se impacto for significativo
- VIBE_INDEX se nova skill/rule emergir

### 8. Auto-revisão + Validação Final
**Tipo**: Execução + Validação
- Verificar contra Rules (especialmente RULE-EDU-001 a 005)
- Verificar alinhamento ao DNA
- **⏸ PAUSA**: Apresentar código para revisão humana

## Saída
Feature implementada, testada, documentada e pronta para commit.
