---
description: Workflow para revisão profunda de código no PhD4Moz (adaptação WF-CORE-003)
---

# WF-CORE-003: Code Review Profundo — PhD4Moz

> Revisão que vai além do estilo — análise de lógica, segurança e alinhamento AHOC.

## Trigger
PR aberto, "revise este código", code review solicitado

## Etapas

### 1. Entendimento do Propósito
- O que este código deveria fazer?
- Ele faz o que se propõe?

### 2. Análise Estrutural
- Separação de responsabilidades adequada?
- Componentes React: Server vs Client correto?
- API routes: tratamento de auth e erros?

### 3. Análise de Lógica
- Algoritmos produzem resultado correto?
- Edge cases tratados? (null, empty, arrays vazias)
- Queries Supabase: `.single()` correto? RLS garante acesso?

### 4. Análise de Segurança (RULE-CORE-004 + RULE-EDU-002)
- Inputs validados antes de uso?
- Dados de bem-estar protegidos?
- API keys em `process.env`?
- Queries Supabase parametrizadas?
- Content do OpenAI filtrado antes de retornar?

### 5. Análise de Performance
- Queries N+1?
- Componentes React com re-renders desnecessários?
- `useEffect` com deps corretas?
- Imagens otimizadas?

### 6. Análise de Alinhamento PhD4Moz
- Mentor IA segue scaffolding progressivo? (RULE-EDU-001)
- Conteúdo alinhado ORPHEUS? (RULE-EDU-003)
- Gamificação com propósito? (RULE-EDU-004)
- Nomenclatura segue DNA? (camelCase TS, kebab-case CSS)

### 7. Relatório
Categorizar achados:
- **🚫 BLOQUEADOR**: Segurança, bugs, violações critical
- **💡 MELHORIA**: Oportunidades que não bloqueiam
- **👏 ELOGIO**: Boas práticas a repetir

## Saída
Relatório categorizado com localização, explicação e sugestão de correção para cada item.
