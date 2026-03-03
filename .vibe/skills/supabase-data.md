---
name: supabase-data
version: 1.0.0
domain: database
triggers:
  - queries ao Supabase
  - gestão de RLS policies
  - criação de novas tabelas ou colunas
  - "supabase", "database", "query", "RLS", "migration"
requires:
  - Supabase project configurado (env vars)
  - Schema existente (supabase/schema.sql)
produces:
  - queries otimizadas
  - client patterns (SSR + client-side)
  - RLS policies
compatible_rules: [RULE-CORE-004, RULE-CORE-005, RULE-EDU-002]
---

## OBJETIVO
Padronizar todas as interações com o Supabase, garantindo segurança (RLS), performance (queries otimizadas) e consistência no acesso a dados.

## CONTEXTO DE ATIVAÇÃO
Ativar quando se trabalhar com: leitura/escrita de dados, autenticação, policies de segurança, migrações de schema, ou subscrições em tempo real.

## SCHEMA EXISTENTE (12+ tabelas)

```
profiles          → Perfis de utilizadores (extends auth.users)
clans             → Clãs Científicos (Malária, TB, HIV, Saúde Materna)
course_modules    → 5 módulos do curso
tasks             → Micro-tarefas dos módulos
task_completions  → Registo de conclusão de tarefas
badges            → 10 badges disponíveis
student_badges    → Badges conquistados por estudante
points_log        → Registo detalhado de XP ganho
wellbeing_checkins → Check-ins emocionais
conversations     → Sessões de chat com Mentor IA
messages          → Mensagens individuais
meetings          → Reuniões com supervisor
notifications     → Notificações in-app
micro_credentials → Certificados por módulo completo
```

## PADRÕES DE ACESSO

### Supabase Client — Server Component
```typescript
// src/lib/supabase/server.ts
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        },
      },
    }
  );
}
```

### Supabase Client — Client Component
```typescript
// src/lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

## QUERIES COMUNS DO PROJETO

### Dashboard do Estudante
```typescript
// Perfil + stats
const { data: profile } = await supabase
  .from('profiles')
  .select('*, clans(*)')
  .eq('id', userId)
  .single();

// Tarefas próximas
const { data: tasks } = await supabase
  .from('tasks')
  .select('*, course_modules(name)')
  .not('id', 'in', completedTaskIds)
  .limit(5);

// Badges conquistados
const { data: badges } = await supabase
  .from('student_badges')
  .select('*, badges(*)')
  .eq('student_id', userId);
```

### Ranking de Clãs
```typescript
const { data: ranking } = await supabase
  .from('clans')
  .select('*, profiles(count)')
  .order('total_points', { ascending: false });
```

### Check-in de Bem-Estar
```typescript
// Inserir check-in
await supabase.from('wellbeing_checkins').insert({
  student_id: userId,
  score,
  emoji,
  note,
  risk_level: calculatedRisk,
  ai_analysis: aiResponse,
});

// Atualizar perfil
await supabase.from('profiles').update({
  wellbeing_score: newAverage,
  risk_status: calculatedRisk,
  last_active_at: new Date().toISOString(),
}).eq('id', userId);
```

## RLS — PRINCÍPIOS

1. **Estudantes** → Só veem seus próprios dados
2. **Mentores/Admins** → Podem ver dados de todos os estudantes
3. **Tabelas de referência** (tasks, badges, clans, modules) → Leitura pública
4. **Dados de bem-estar** → Política mais restritiva (apenas o próprio + admin)

## MIGRAÇÕES

### Convenção
- Ficheiros em `supabase/migrations/` com timestamp
- Formato: `YYYYMMDDHHMMSS_description.sql`
- Toda migration TEM `-- ROLLBACK:` instruções no final

### Exemplo
```sql
-- Migration: 20260303_add_confidence_score.sql
ALTER TABLE profiles ADD COLUMN confidence_score DECIMAL(3,1) DEFAULT 5.0;

-- ROLLBACK:
-- ALTER TABLE profiles DROP COLUMN confidence_score;
```

## PROCESSO INTERNO

### Passo 1 — Verificar schema existente
Antes de criar tabelas, verificar `supabase/schema.sql` para evitar duplicação.

### Passo 2 — RLS primeiro
Toda nova tabela DEVE ter RLS habilitado e policies definidas antes de ir para produção.

### Passo 3 — Queries com select explícito
Nunca usar `select('*')` em produção. Especificar campos necessários para performance.

### Passo 4 — Tratar erros
```typescript
const { data, error } = await supabase.from('table').select();
if (error) {
  console.error('Supabase error:', error.message); // sem dados sensíveis
  throw new Error('Falha ao carregar dados');
}
```

## ANTI-PADRÕES
- ❌ Queries sem tratamento de erro
- ❌ `select('*')` sem necessidade
- ❌ Service role key no client-side
- ❌ Tabelas sem RLS
- ❌ Migrations sem rollback
- ❌ Dados sensíveis em logs (wellbeing_score, notas pessoais)
