---
description: Workflow para refactoring seguro no PhD4Moz (adaptação WF-CORE-004)
---

# WF-CORE-004: Refactor Seguro — PhD4Moz

> Mudar o design sem mudar o comportamento. Cada passo é verificável e reversível.

## Trigger
"refatore", código com alta complexidade, débito técnico identificado

## Etapas

### 1. Diagnóstico
**Tipo**: Execução
- Qual o problema? Complexidade alta? Duplicação? Acoplamento?
- Medir antes: linhas de código, profundidade de indentação

### 2. Confirmar Objetivo
**Tipo**: Validação
- "Quero refatorar X para Y. O objetivo é Z. Concordam?"
- **⏸ PAUSA**: Aguardar confirmação

### 3. Verificar Cobertura de Testes
**Tipo**: Decisão
- Existem testes cobrindo o comportamento?
  - NÃO → Escrever testes primeiro
  - SIM → Continuar

### 4. Snapshot de Comportamento
**Tipo**: Execução
// turbo
- Documentar inputs/outputs esperados
- Registar estado visual (screenshots se UI)

### 5. Refatorar Incrementalmente
**Tipo**: Execução (Loop)
- Uma mudança de cada vez
- Após cada passo: build compila? Testes passam?
  - SIM → Próximo passo
  - NÃO → Reverter e analisar

### 6. Comparação Antes/Depois
**Tipo**: Execução
- Complexidade melhorou?
- Legibilidade melhorou?
- Performance não regrediu?

### 7. Validação Final
**Tipo**: Validação
- **⏸ PAUSA**: Apresentar diff para aprovação
- Atualizar documentação se necessário

## Princípio Fundamental
> Refactor = mudar COMO sem mudar O QUÊ. Se o comportamento muda, é uma feature (usar WF-CORE-001).

## Saída
Código refatorado + testes passando + comparação de métricas antes/depois.
