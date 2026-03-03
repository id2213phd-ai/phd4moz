---
name: wellbeing-monitor
version: 1.0.0
domain: health
triggers:
  - implementação de check-ins emocionais
  - sistema de alertas de risco
  - monitorização de bem-estar do doutorando
  - "bem-estar", "wellbeing", "burnout", "risco", "check-in"
requires:
  - Schema Supabase (wellbeing_checkins, notifications)
  - Integração Twilio/Nodemailer para alertas
  - OpenAI para análise de sentimento
produces:
  - interface de check-in emocional
  - sistema de alertas multichannel
  - dashboard de tendências de bem-estar
compatible_rules: [RULE-CORE-004, RULE-EDU-002, RULE-EDU-005]
---

## OBJETIVO
Monitorizar o bem-estar emocional e académico dos doutorandos, identificar sinais de risco (burnout, isolamento, desmotivação) e acionar alertas apropriados para mentores e administradores.

## CONTEXTO DE ATIVAÇÃO
Ativar quando se trabalhar com funcionalidades de bem-estar: check-ins emocionais, análise de sentimento, alertas de risco, dashboard de tendências, notificações para mentores.

## SISTEMA DE CHECK-IN

### Interface do Check-in
```
"Como te sentes hoje?" 

😰 (1-2)  😟 (3-4)  😐 (5-6)  😊 (7-8)  🤩 (9-10)

[Nota opcional: campo de texto livre]
```

### Dados Capturados
| Campo | Tipo | Descrição |
|-------|------|-----------|
| score | 1-10 | Escala numérica de bem-estar |
| emoji | texto | Representação visual selecionada |
| note | texto | Contexto livre (opcional) |
| risk_level | enum | low, medium, high (calculado pela IA) |
| ai_analysis | texto | Análise de sentimento pela OpenAI |

## SISTEMA DE ALERTAS DE RISCO

### Classificação de Risco
```
LOW (verde):
  - Score ≥ 7
  - Sem padrão de declínio
  → Ação: Nenhuma

MEDIUM (amarelo):
  - Score 4-6
  - OU declínio de 3+ pontos em 2 semanas
  - OU 2+ check-ins consecutivos < 6
  → Ação: Notificação in-app + flag no admin dashboard

HIGH (vermelho):
  - Score ≤ 3
  - OU 3+ check-ins consecutivos < 5
  - OU palavras-chave: "desistir", "não consigo", "sozinho/a"
  - OU ausência de check-in por 7+ dias
  → Ação: Alerta multichannel (Web + WhatsApp + Email para mentor)
```

### Fluxo de Alerta
```
Check-in submetido
    ↓
IA analisa score + nota textual
    ↓
Calcula risk_level
    ↓
[DECISÃO] Risco alto?
    → SIM → Enviar alerta multichannel
            → WhatsApp para mentor (Twilio)
            → Email para coordenador (Nodemailer)
            → Notificação in-app (notifications table)
    → NÃO → Registar normalmente
    ↓
Atualizar profiles.wellbeing_score (média ponderada)
Atualizar profiles.risk_status
```

## ANÁLISE IA DO BEM-ESTAR

### System Prompt para Análise
```
Você é um analista de bem-estar do programa PhD4Moz para doutorandos em
saúde pública de Moçambique. Analise o check-in do estudante e:

1. Classifique o risco: LOW, MEDIUM ou HIGH
2. Identifique potenciais fatores (académicos, pessoais, sociais)
3. Sugira uma ação concreta e empática

Contexto: O estudante está num programa de doutoramento com pressão
académica significativa. Mostre empatia e sensibilidade cultural.

IMPORTANTE: Nunca minimize os sentimentos do estudante. Nunca sugira
que o problema é simples ou fácil de resolver.
```

## DASHBOARD DE TENDÊNCIAS

### Visualizações
- **Gráfico semanal**: Evolução do score nos últimos 7 dias
- **Média mensal**: Comparação com mês anterior
- **Padrões**: Correlação entre bem-estar e produtividade (tarefas/XP)
- **Alertas ativos**: Lista de estudantes em risco (admin view)

## PROCESSO INTERNO

### Passo 1 — RULE-EDU-002 sempre ativa
Dados de bem-estar são **SENSÍVEIS**. Nunca em logs, nunca em responses públicas, nunca visíveis para outros estudantes.

### Passo 2 — Empai first
Toda interface de bem-estar deve comunicar acolhimento:
- Cores suaves e reconfortantes
- Linguagem empática ("Partilha como te sentes — sem julgamentos")
- Opção de check-in anónimo (nota sem identificação)

### Passo 3 — Alertas proporcional
Não alarmar sem necessidade. Um check-in baixo isolado ≠ risco alto. Considerar sempre a tendência temporal (últimos 7-14 dias).

### Passo 4 — Multichannel
Alertas de risco alto devem chegar ao mentor por **múltiplos canais** para garantir que são vistos rapidamente.

## ANTI-PADRÕES
- ❌ Expor scores de bem-estar para outros estudantes
- ❌ Penalizar de alguma forma por scores baixos
- ❌ Forçar check-ins (deve ser voluntário, mas incentivado)
- ❌ Análise de sentimento sem contexto cultural
- ❌ Alertas que geram mais ansiedade no estudante
- ❌ Armazenar dados de bem-estar sem encriptação
