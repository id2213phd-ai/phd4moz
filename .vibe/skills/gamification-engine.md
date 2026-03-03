---
name: gamification-engine
version: 1.0.0
domain: edtech
triggers:
  - implementação de mecânicas de recompensa
  - criação de leaderboards ou rankings
  - sistema de pontos, badges ou streaks
  - "XP", "pontos", "badge", "clã", "streak", "nível"
requires:
  - DNA do projeto (especialmente gamification section)
  - Schema do Supabase (points_log, badges, student_badges, clans)
produces:
  - componentes de gamificação React
  - lógica de cálculo de XP/níveis
  - queries Supabase para rankings
compatible_rules: [RULE-CORE-001, RULE-EDU-004, RULE-CORE-004]
---

## OBJETIVO
Implementar mecânicas de gamificação que criem hábitos de estudo consistentes e motivem os doutorandos, garantindo que cada elemento de jogo esteja ligado a um outcome real de aprendizagem.

## CONTEXTO DE ATIVAÇÃO
Ativar quando se trabalhar com qualquer mecânica de recompensa, competição ou progressão: XP, níveis, badges, streaks, clãs, leaderboards, micro-credenciais.

## SISTEMA DE XP E NÍVEIS

### Tabela de XP
| Ação | XP Base | Multiplicador |
|------|---------|---------------|
| Completar tarefa do módulo | 10-50 | ×1.5 se streak ativo |
| Check-in de bem-estar | 20 | ×1.0 |
| Interação com Mentor IA | 10 | ×1.0 |
| Completar quiz | 30-60 | ×2.0 se score > 80% |
| Ajudar colega (peer) | 25 | ×1.0 |
| Completar módulo inteiro | 200 | ×1.0 |

### Níveis (Thresholds)
```
Nível 1: Explorador Académico    →    0 - 500 XP
Nível 2: Investigador Iniciante  →  500 - 1.500 XP
Nível 3: Pesquisador Atento      → 1.500 - 3.000 XP
Nível 4: Investigador Dedicado   → 3.000 - 5.000 XP
Nível 5: Académico Exemplar      → 5.000+ XP
```

## STREAKS (Inspiração: Duolingo)

### Mecânica
- Contagem de dias consecutivos com pelo menos 1 atividade significativa
- **Nudge diário**: Notificação (web + WhatsApp) se o streak está em risco
- **Streak Freeze**: Disponível após 7 dias consecutivos (1 passe gratuito)
- **Streak Reset**: Após 2 dias sem atividade, streak volta a 0

### Atividades que contam para o streak
- Completar 1 tarefa de qualquer módulo
- Fazer check-in de bem-estar
- Interagir com Mentor IA (mínimo 3 mensagens)
- Submeter exercício de escrita

## CLÃS CIENTÍFICOS

### Mecânica
- 4 clãs baseados em áreas de investigação: Malária, TB, HIV, Saúde Materna
- Ranking semanal baseado em XP total dos membros
- Promoções/rebaixamentos no final de cada mês
- Colaboração: tarefas completadas em grupo dão bonus ao clã

### Dados no Supabase
```sql
-- Ranking de clãs
SELECT c.name, c.icon, SUM(p.total_xp) as clan_xp, COUNT(p.id) as members
FROM clans c JOIN profiles p ON p.clan_id = c.id
GROUP BY c.id ORDER BY clan_xp DESC;
```

## BADGES E MICRO-CREDENCIAIS

### Categorias
| Categoria | Exemplos | Trigger |
|-----------|----------|---------|
| integrity | Guardião da Integridade | Módulo de ética completo |
| writing | Escritor Iniciante, Master da Revisão | Submissão de rascunhos |
| communication | Embaixador da Comunicação | Módulo de comunicação |
| wellbeing | Guerreiro do Bem-Estar | 4 check-ins consecutivos |
| peer | Mentor de Pares | Ajudar 5 colegas |

### Micro-Credenciais
- Certificado digital ao completar cada módulo (5 no total)
- Emitidos via `micro_credentials` table no Supabase
- Linkados ao perfil público do doutorando

## PROCESSO INTERNO

### Passo 1 — Mapear a mecânica ao outcome
Antes de implementar qualquer mecânica, pergunte: "Que comportamento de aprendizagem esta mecânica incentiva?" Se não houver resposta clara → não implementar.

### Passo 2 — Conectar ao Supabase
Toda mecânica de gamificação deve ter persistência:
- XP → `points_log` + `profiles.total_xp`
- Badges → `student_badges`
- Streaks → `profiles.streak_days`
- Clãs → `clans.total_points`

### Passo 3 — Feedback imediato
Toda ação gamificada deve ter feedback visual instantâneo:
- Animação de "+X XP" ao completar tarefa
- Toast notification para badges desbloqueados
- Progress bar atualizada em tempo real

### Passo 4 — Evitar manipulação
Implementar validações server-side para prevenir gaming:
- Rate limiting em ações que dão XP
- Verificação de qualidade mínima em exercícios
- Cooldown entre interações com mentor IA

## ANTI-PADRÕES
- ❌ XP por ações sem valor educativo (login diário sem atividade)
- ❌ Gamificação que gera ansiedade ao invés de motivação
- ❌ Rankings que expõem ou humilham os últimos colocados
- ❌ Badges impossíveis de conquistar (desmotivação)
- ❌ Economia virtual com itens que não agregam valor educativo
