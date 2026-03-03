---
description: Workflow de sprint MVP para o experimento PhD4Moz (WF-MVP-001)
---

# WF-MVP-001: MVP Sprint — PhD4Moz

> Workflow novo para sprints rápidos focados em tornar a aplicação
> funcional para o experimento com utilizadores reais.

## Trigger
Sprint do experimento, "precisamos implementar X para o MVP", deadline

## Filosofia
O MVP Sprint é uma versão compacta do Feature Development (WF-CORE-001)
otimizada para velocidade sem sacrificar qualidade crítica. A prioridade
é ter funcionalidades UTILIZÁVEIS, mesmo que não perfeitas.

## Priorização MVP — O que importa AGORA

### ✅ Must-Have (Bloqueia o experimento)
1. **Auth real** com Supabase (login/registro funcional)
2. **Dashboard conectado** ao Supabase (dados reais, não mock)
3. **Mentor IA funcional** (chat com OpenAI + contexto do estudante)
4. **Check-in de bem-estar** (salvar no Supabase + alerta básico)
5. **Tarefas** → criar + completar + ganhar XP

### 💡 Should-Have (Melhora o experimento)
6. Streaks automáticos (calcular dias consecutivos)
7. Leaderboard de clãs (ranking real)
8. Badges automáticos (trigger por completar módulo)
9. WhatsApp alerts (Twilio sandbox)
10. Preparação de reuniões com IA

### 🔮 Nice-to-Have (Futuro)
11. Micro-credenciais (certificados)
12. Ligas semanais (inspiração Duolingo)
13. Economia virtual (tokens)
14. Real-time updates (Supabase subscriptions)

## Etapas do Sprint

### 1. Context Sync (5 min)
**Tipo**: Execução
// turbo
- Ler `.vibe/project_dna.yaml`
- Ler `.vibe/VIBE_INDEX.md`
- Verificar estado atual do projeto (o que já funciona?)
- Identificar próximo item Must-Have a implementar

### 2. Scope Lock (10 min)
**Tipo**: Validação
- Definir: "Neste sprint vou implementar X e Y"
- Definir: "NÃO vou fazer Z (fica para o próximo sprint)"
- **⏸ PAUSA**: Confirmação humana do scope

### 3. Implement (tempo variável)
**Tipo**: Execução
- Seguir WF-CORE-001 simplificado:
  - Interfaces/tipos primeiro
  - Lógica core
  - Conectar Supabase/OpenAI
  - CSS alinhado com globals.css existente

### 4. Smoke Test (10 min)
**Tipo**: Verificação
// turbo
- Funcionalidade funciona localmente?
- Console sem erros?
- Dados salvam/carregam do Supabase?
- UI responsiva? (desktop + mobile)

### 5. Document Sprint (5 min)
**Tipo**: Execução
- Atualizar VIBE_INDEX.md se novas skills/rules emergiram
- Marcar item como concluído no checklist Must-Have
- Notas sobre o que falta para o próximo sprint

### 6. Commit
**Tipo**: Execução
```bash
git add -A
git commit -m "feat(mvp): [descrição da feature] — Sprint MVP"
git push
```

## Critérios de Aceitação MVP
- [ ] Feature funcional e utilizável (não precisa ser perfeita)
- [ ] Dados persistidos no Supabase (não mock)
- [ ] Sem erros no console do browser
- [ ] UI consistente com design existente (glassmorphism, dark theme)
- [ ] Rules CRITICAL respeitadas (RULE-EDU-001, RULE-EDU-002, RULE-CORE-004)

## Cadência Sugerida
- 1-2 sprints por sessão de trabalho
- Cada sprint deve entregar 1 feature funcional
- Review ao final do dia: "Quantos Must-Have restam?"

## Saída
Feature MVP funcional + commit + checklist atualizado.
