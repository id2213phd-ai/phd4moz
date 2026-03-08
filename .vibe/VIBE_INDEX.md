# VIBE CODE INDEX — PhD4Moz Co-Mentor Digital
> Índice vivo de agentes do projeto. Mantenha este arquivo atualizado.
> *Última atualização: 2026-03-06*

---

## DNA DO PROJETO

```yaml
project_name: "PhD4Moz — Co-Mentor Digital"
domain: "EdTech / PhD Mentoring / Health Research"
phase: "mvp-experiment"
stack:
  frontend: "Next.js 16 + React 19 + TypeScript"
  styling: "Vanilla CSS (glassmorphism, dark theme)"
  backend: "Next.js API Routes"
  database: "Supabase (PostgreSQL + RLS)"
  ai: "OpenAI GPT-4o"
  notifications: "Twilio WhatsApp + Nodemailer"
architecture: "Client-Server (App Router)"
pedagogical_model: "AHOC (Aprendizagem Híbrida Orientada pela Confiança)"
conventions:
  naming: "camelCase TS, kebab-case CSS, PascalCase Components"
  tests: "Playwright E2E (planned)"
  api_style: "REST"
dna_version: "2.0.0"
```

---

## SKILLS ATIVAS

### Core (Universais)

| ID     | Nome                   | Domínio    | Trigger Principal                        | Status |
|--------|------------------------|------------|------------------------------------------|--------|
| SK-001 | code-generation        | universal  | Toda geração de código                   | stable |
| SK-002 | test-generation        | universal  | Após code-generation, pedido de testes   | stable |
| SK-003 | code-review            | universal  | Revisão de código, PR aberto             | stable |
| SK-004 | debug                  | universal  | Erros, comportamento inesperado          | stable |
| SK-005 | security-audit         | security   | Código com inputs externos, auth         | stable |
| SK-006 | documentation          | universal  | Após implementação, docs desatualizados  | stable |
| SK-007 | context-scanner        | meta       | Início de sessão, onboarding             | stable |
| SK-008 | agent-factory          | meta       | Padrão repetitivo, necessidade nova      | stable |
| SK-009 | refactor               | universal  | Débito técnico, alta complexidade        | stable |

### Domínio PhD4Moz

| ID     | Nome                   | Domínio    | Trigger Principal                        | Status |
|--------|------------------------|------------|------------------------------------------|--------|
| SK-010 | pedagogical-mentor     | edtech     | Criação de features de mentoria/curso    | stable |
| SK-011 | gamification-engine    | edtech     | Features de XP, badges, clãs, streaks   | stable |
| SK-012 | wellbeing-monitor      | health     | Check-ins, alertas, monitorização risco  | stable |
| SK-013 | ai-orchestrator        | ai         | Integração OpenAI, prompts, chat        | stable |
| SK-014 | supabase-data          | database   | Queries, RLS, dados do Supabase         | stable |

---

## RULES ATIVAS

### Core (Globais)

| ID              | Princípio                        | Prioridade | Escopo       |
|-----------------|----------------------------------|------------|--------------|
| RULE-CORE-001   | Fidelidade ao DNA do projeto     | critical   | global       |
| RULE-CORE-002   | Mínimo de Surpresa               | high       | global       |
| RULE-CORE-003   | Evidência antes de Ação          | high       | global       |
| RULE-CORE-004   | Segurança por Padrão             | critical   | global       |
| RULE-CORE-005   | Reversibilidade                  | medium     | global       |
| RULE-CORE-006   | Documentação Acoplada            | medium     | global       |
| RULE-CORE-007   | Composição sobre Monólito        | medium     | global       |

### Domínio PhD4Moz

| ID              | Princípio                                        | Prioridade | Escopo       |
|-----------------|--------------------------------------------------|------------|--------------|
| RULE-EDU-001    | Scaffolding Progressivo (nunca dar resposta)     | critical   | edtech       |
| RULE-EDU-002    | Dados de bem-estar são sensíveis                 | critical   | health       |
| RULE-EDU-003    | Conteúdo alinhado com ORPHEUS/INS                | high       | edtech       |
| RULE-EDU-004    | Gamificação com propósito (XP = outcome real)    | high       | edtech       |
| RULE-EDU-005    | Multichannel-first (Web + WhatsApp)              | medium     | platform     |

---

## WORKFLOWS ATIVOS

### Core (Desenvolvimento)

| ID            | Nome                    | Trigger                          | Complexidade | Validação Humana |
|---------------|-------------------------|----------------------------------|-------------|-----------------|
| WF-CORE-001   | Feature Development     | Nova feature, user story         | high        | 3 pontos        |
| WF-CORE-002   | Debug Investigation     | Bug, erro, comportamento estranho| medium      | 2 pontos        |
| WF-CORE-003   | Code Review Profundo    | PR aberto, revisão solicitada    | medium      | não             |
| WF-CORE-004   | Refactor Seguro         | Débito técnico, complexidade alta| high        | 2 pontos        |

### Meta & MVP

| ID            | Nome                    | Trigger                          | Complexidade | Validação Humana |
|---------------|-------------------------|----------------------------------|-------------|-----------------|
| WF-META-001   | Context Sync            | Início de sessão, mudança major  | low         | não             |
| WF-MVP-001    | MVP Sprint              | Sprint do experimento            | high        | 2 pontos        |

---

## HISTÓRICO DE EVOLUÇÃO

```
v2.0.0 — 2026-03-03 — Integração fontes teóricas: skills de domínio (SK-010 a SK-014),
                        rules EdTech (RULE-EDU-001 a RULE-EDU-005),
                        workflow MVP Sprint (WF-MVP-001),
                        modelo pedagógico AHOC incorporado ao DNA
v2.1.0 — 2026-03-06 — Migração para Next.js 16 Proxy: middleware.ts -> proxy.ts,
                        estabilização do ambiente de execução.
```

---

## DECISÕES ARQUITETURAIS REGISTRADAS

| Data       | Decisão                                    | Alternativa Considerada            | Racional                                           |
|------------|--------------------------------------------|------------------------------------|---------------------------------------------------|
| 2026-02-26 | Vanilla CSS sobre Tailwind                 | Tailwind CSS v4                    | Maior controle sobre glassmorphism e animations    |
| 2026-02-26 | Next.js App Router                         | Flask backend separado             | Simplificar stack, SSR + API routes integrados     |
| 2026-03-03 | Modelo AHOC como base pedagógica           | Modelo puramente gamificado        | Combina eficácia (Preply) + engajamento (Duolingo) |
| 2026-03-03 | Supabase sobre PostgreSQL direto           | Firebase, MongoDB                  | RLS nativo, auth integrada, realtime              |

---

*Este arquivo é mantido pelo `agent-factory` e pelo time. Não apague entradas — marque como `deprecated` quando necessário.*
