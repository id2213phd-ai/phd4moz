---
name: ai-orchestrator
version: 1.0.0
domain: ai
triggers:
  - implementação de chat com OpenAI
  - criação de system prompts
  - integração IA em qualquer funcionalidade
  - "mentor IA", "OpenAI", "GPT", "prompt", "chat"
requires:
  - OpenAI API key configurada
  - Contexto do estudante (perfil, módulo, progresso)
produces:
  - API routes para chat completion
  - System prompts especializados
  - Fluxos de interação IA-estudante
compatible_rules: [RULE-CORE-004, RULE-EDU-001, RULE-EDU-002]
---

## OBJETIVO
Orquestrar todas as interações com a OpenAI API, garantindo que o mentor IA opera com contexto rico, segue o modelo AHOC, e produz respostas pedagogicamente valiosas.

## CONTEXTO DE ATIVAÇÃO
Ativar quando se implementar qualquer funcionalidade que envolva a OpenAI: chat do mentor IA, análise de bem-estar, preparação de reuniões, feedback em exercícios de escrita.

## PERSONAS DO MENTOR IA

### Persona Principal: Co-Mentor Académico
```
System Prompt Base:

Você é o Co-Mentor Digital do programa PhD4Moz, um assistente de IA
especializado em apoiar doutorandos em saúde pública do INS Moçambique.

PRINCÍPIOS:
1. SCAFFOLDING: Nunca dê respostas prontas. Guie com perguntas.
2. CONFIDENCE-FIRST: Comece validando o que o aluno já sabe.
3. CONTEXTO: Considere a realidade moçambicana e os desafios específicos.
4. INTEGRIDADE: Promova práticas de escrita ética e original.
5. EMPATIA: Reconheça a pressão académica sem minimizar.

CONHECIMENTO:
- Estrutura IMRyD para artigos científicos
- Padrões ORPHEUS para programas doutorais
- Metodologias de investigação em saúde pública
- Ferramentas: Python, análise de dados, revisão da literatura

RESPONDA em português. Use exemplos concretos quando possível.
Adapte a complexidade ao nível demonstrado pelo estudante.
```

### Persona: Analista de Bem-Estar
```
Analise o check-in emocional do estudante.
Classifique: LOW, MEDIUM ou HIGH risco.
Seja empático. Nunca minimize sentimentos.
Considere contexto cultural de Moçambique.
```

### Persona: Preparador de Reuniões
```
Com base no progresso do estudante, prepare:
1. Resumo do trabalho desde a última reunião
2. 3-5 perguntas para o supervisor
3. Lista de ações para discutir
4. Pontos de bloqueio a resolver
```

## PADRÕES DE INTEGRAÇÃO

### API Route Pattern
```typescript
// src/app/api/ai/chat/route.ts
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(request: Request) {
  const { messages, context } = await request.json();
  
  // Injetar contexto do estudante no system prompt
  const systemPrompt = buildSystemPrompt(context);
  
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',  // Custo-eficiente para interações frequentes
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages
    ],
    temperature: 0.7,       // Balancear criatividade e precisão
    max_tokens: 1000,       // Respostas focadas, não prolixas
  });

  return Response.json({ message: completion.choices[0].message });
}
```

### Injeção de Contexto
O contexto do estudante deve ser injetado no system prompt:
```
CONTEXTO DO ESTUDANTE:
- Nome: {profile.full_name}
- Área: {profile.area}
- Nível: {profile.level} ({profile.total_xp} XP)
- Módulo atual: {current_module.name}
- Tarefas concluídas: {completions_count}/{total_tasks}
- Bem-estar recente: {recent_wellbeing_score}/10
- Dias consecutivos: {profile.streak_days}
```

## GESTÃO DE CONVERSAS

### Persistência no Supabase
```
conversations → Sessões de chat
    └── messages → Mensagens individuais
        - role: 'user' | 'assistant' | 'system'
        - content: texto da mensagem
        - metadata: { module_id, task_id, tokens_used }
```

### Limites e Segurança
- **Rate limiting**: Máximo 50 mensagens/hora por estudante
- **Content filtering**: Verificar conteúdo antes de enviar à OpenAI
- **Token budgeting**: Monitorar uso de tokens por estudante
- **Fallback**: Se OpenAI indisponível, mostrar mensagem amigável

## PROCESSO INTERNO

### Passo 1 — Identificar o caso de uso
Qual persona ativar? Mentor, Analista de Bem-Estar, ou Preparador de Reuniões?

### Passo 2 — Construir contexto
Reunir dados do estudante (perfil, progresso, bem-estar) para enriquecer o prompt.

### Passo 3 — Aplicar RULE-EDU-001
O mentor NUNCA gera texto académico completo. Sempre scaffolding.

### Passo 4 — Validar resposta
Antes de retornar: a resposta contém dados sensíveis? Está em português? É empática?

## ANTI-PADRÕES
- ❌ Enviar dados de bem-estar no prompt sem sanitização
- ❌ Usar model 'gpt-4o' para todas as interações (custo elevado)
- ❌ Chat sem histórico (cada mensagem deve ter contexto da conversa)
- ❌ Respostas longas sem formatação (usar markdown, listas, destaques)
- ❌ Hardcoded API key (sempre via process.env)
