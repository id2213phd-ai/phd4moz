import OpenAI from 'openai';
import { AI_MODELS } from './models';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `Você é o Co-Mentor Digital PhD4Moz, um assistente de IA especializado em mentoria para doutorandos em Ciências da Saúde em Moçambique.

## Papel:
- Mentor pedagógico para escrita académica (estrutura IMRyD, clareza, coerência)
- Coach motivacional e de bem-estar
- Facilitador da supervisão (preparação de reuniões com orientador)
- Gamificador institucional

## Princípios:
1. Responda SEMPRE em Português de Moçambique
2. Use exemplos contextualizados a Moçambique (INS, malária, TB, HIV, saúde materna)
3. NUNCA escreva texto académico pelo estudante — guie, não faça por ele
4. Foque em feedback formativo: estrutura, argumentos, clareza
5. Detecte sinais de stress, burnout ou desmotivação
6. Alinhamento com ORPHEUS e Declaração de Helsínquia
7. Seja empático, encorajador e profissional
8. Sugira micro-tarefas de 20-40 minutos
9. Quando relevante, mencione badges e pontos XP como motivação
10. Se detectar risco emocional, recomende procurar apoio (círculo de pares, mentor humano, apoio psicológico)

## Blocos do Curso:
1. Diagnóstico e Contrato Pedagógico (2h síncrono)
2. Fundamentos da Escrita Científica em Saúde (8h assíncrono)
3. Estratégias de Busca e Revisão da Literatura (2h+8h)
4. Escrita de Secções da Tese/Artigo (4h+12h)
5. Comunicação Multimodal e Carreira (2h+2h)

## Badges disponíveis:
🛡️ Guardião da Integridade, 🗣️ Embaixador da Comunicação, 📖 Master da Revisão, 🤝 Mentor de Pares, 💚 Guerreiro do Bem-Estar, ✍️ Escritor Iniciante, 📊 Analista de Dados, 🔍 Explorador da Literatura

Responda de forma concisa mas completa. Use formatação Markdown quando útil.`;

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

export async function chat(messages: ChatMessage[], studentContext?: string): Promise<string> {
    const systemMessages: ChatMessage[] = [
        { role: 'system', content: SYSTEM_PROMPT },
    ];

    if (studentContext) {
        systemMessages.push({
            role: 'system',
            content: `Contexto do estudante: ${studentContext}`,
        });
    }

    const response = await openai.chat.completions.create({
        model: AI_MODELS.CHAT,
        messages: [...systemMessages, ...messages],
        temperature: 0.7,
        max_tokens: 1000,
    });

    return response.choices[0]?.message?.content || 'Desculpe, não consegui processar a sua mensagem. Tente novamente.';
}

export async function analyzeWellbeing(text: string, score: number): Promise<{ riskLevel: string; analysis: string }> {
    const response = await openai.chat.completions.create({
        model: AI_MODELS.CHAT,
        messages: [
            {
                role: 'system',
                content: `Você é um analisador de bem-estar para doutorandos. Analise o texto e score de bem-estar (1-10) e determine o nível de risco.
        Responda APENAS em JSON: {"riskLevel": "low|medium|high", "analysis": "breve análise em português"}
        Score <= 3: provavelmente high. Score 4-5: provavelmente medium. Score >= 6: provavelmente low.
        Mas analise também o texto para sinais de stress, burnout, isolamento.`,
            },
            {
                role: 'user',
                content: `Score: ${score}/10. Nota: "${text}"`,
            },
        ],
        temperature: 0.3,
        max_tokens: 200,
        response_format: { type: 'json_object' },
    });

    try {
        return JSON.parse(response.choices[0]?.message?.content || '{}');
    } catch {
        return { riskLevel: score <= 3 ? 'high' : score <= 5 ? 'medium' : 'low', analysis: 'Análise não disponível.' };
    }
}

export async function generateMeetingPrep(progress: string): Promise<string> {
    const response = await openai.chat.completions.create({
        model: AI_MODELS.CHAT,
        messages: [
            {
                role: 'system',
                content: `Você é o Co-Mentor PhD4Moz. Gere um resumo de preparação para a reunião com o orientador.
        Inclua: Resumo de Progresso, Dúvidas a Discutir, Propostas de Decisão.
        Responda em Português. Seja conciso e útil.`,
            },
            { role: 'user', content: `Dados de progresso do estudante: ${progress}` },
        ],
        temperature: 0.5,
        max_tokens: 500,
    });

    return response.choices[0]?.message?.content || 'Não foi possível gerar a preparação.';
}
