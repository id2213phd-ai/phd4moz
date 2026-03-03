---
description: Workflow para investigação de bugs no PhD4Moz (adaptação WF-CORE-002)
---

# WF-CORE-002: Debug Investigation — PhD4Moz

> Para quando algo está quebrado e a causa não é óbvia.

## Trigger
Bug reportado, erro em produção, comportamento inesperado

## Etapas

### 1. Coleta de Evidências
**Tipo**: Execução
- Reunir: mensagem de erro exata, stack trace completo
- Ambiente: dev ou staging?
- O que mudou recentemente? (commits, deps, config)
- Verificar `.env.local` para keys expiradas (OpenAI, Supabase, Twilio)

### 2. Geração de Hipóteses
**Tipo**: Execução
- Produzir 3-5 hipóteses ordenadas por probabilidade
- Para cada: "Se verdadeira, esperaría ver X"
- **⏸ PAUSA**: Time adiciona contexto se necessário

### 3. Criação de Teste de Reprodução
**Tipo**: Execução
// turbo
- Tentar reproduzir o problema localmente
- Se API route: testar via curl/fetch direto
- Se UI: verificar console do browser + Network tab

### 4. Testar Hipóteses
**Tipo**: Execução (Loop)
- Para cada hipótese (mais provável primeiro):
  - Testar com evidências
  - Confirmada? → Sair do loop
  - Esgotadas? → **⏸ PAUSA** para mais contexto

### 5. Correção
**Tipo**: Execução
- Corrigir causa raiz (não apenas sintoma)
- Teste de reprodução deve passar após correção
- Adicionar teste de regressão

### 6. Post-mortem (se produção)
**Tipo**: Execução
- Documentar: causa, impacto, correção, prevenção futura
- Se pattern recorrente → considerar nova Rule via agent-factory

## Saída
Bug corrigido + teste de regressão + documentação do que aconteceu.
