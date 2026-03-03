---
description: Workflow de sincronização de contexto no início de sessão (WF-META-001)
---

# WF-META-001: Context Sync — PhD4Moz

> Atualizar o DNA e contexto do projeto para que todos os agentes operem
> com informação atual e precisa. Executar no início de cada sessão.

## Trigger
Início de nova sessão de trabalho, mudança significativa no projeto

## Etapas

### 1. Ler DNA Existente
**Tipo**: Execução
// turbo
- Ler `.vibe/project_dna.yaml`
- Ler `.vibe/VIBE_INDEX.md`
- Verificar `package.json` para mudanças em deps
- Verificar `.env.local` para keys configuradas

### 2. Verificar Mudanças
**Tipo**: Decisão
- Novas dependências instaladas?
- Novos ficheiros ou pastas criados?
- Schema do Supabase mudou?
- Novo módulo ou feature implementado?

### 3. Atualizar DNA (se necessário)
**Tipo**: Execução
- Atualizar `project_dna.yaml` com mudanças detectadas
- Incrementar `dna_version`
- Atualizar `last_updated`

### 4. Verificar Agentes
**Tipo**: Decisão
- Alguma skill ficou obsoleta?
- Alguma nova skill é necessária?
- Alguma rule deve ser ajustada?

### 5. Atualizar VIBE_INDEX.md
**Tipo**: Execução
- Adicionar novos agentes se detectados
- Marcar agentes obsoletos como `deprecated`
- Atualizar histórico de evolução

### 6. Resumo de Estado
**Tipo**: Execução
- Produzir: "O projeto está no estado X, com Y funcional e Z por implementar"
- Recomendar: próximo workflow a executar

## Saída
DNA atualizado + resumo de estado + recomendação de próximo passo.
