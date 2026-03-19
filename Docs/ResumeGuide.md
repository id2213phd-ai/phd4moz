# 🛠️ Guia de Retoma Técnica (Developer Hand-off)

## Visão Geral do Sistema
O PhD4Moz é uma aplicação Web moderna construída com **Next.js 16 (App Router)** e **Supabase**.

## Onde Retomar o Trabalho

### 1. Lógica do Mentor IA (`src/app/api/ai/chat`)
- Implementámos o sistema de personas.
- O prompt base segue o modelo **AHOC** (Scaffolding > Respostas Prontas).
- **Próximo passo**: Melhorar a injeção de contexto (RAG) para incluir as teses reais dos alunos no prompt.

### 2. Motor de Gamificação (`supabase/migrations` ou `src/lib/gamification.ts`)
- O sistema de XP e Níveis está funcional via `points_log`.
- **Streaks**: A lógica reside na atualização diária do perfil.
- **Clãs**: Estão mapeados no Supabase, mas a interface de ranking de clãs pode ser expandida.

### 3. Monitor de Bem-Estar
- Tabelas de `wellbeing_checkins` guardam o histórico emocional.
- **Alertas**: Estão configurados para disparar via WhatsApp (Twilio) e Email (Nodemailer) quando o risco é **HIGH**.

## Configurações Necessárias (`.env.local`)
Certifica-te que tens as seguintes chaves configuradas:
- `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY`
- `TWILIO_AUTH_TOKEN` (Sandbox)

## Filosofia de Código
- **Semantismo Primeiro**: Usamos Vanilla CSS para manter o controlo total sobre o Glassmorphism e animações.
- **Sessões de 2h**: A aplicação foi desenhada para módulos híbridos (M1 a M5).

---
**Nota**: O projeto está na fase "MVP Experiment". A base de dados contém dados mock para teste, pronta para migração para utilizadores reais no INS.
