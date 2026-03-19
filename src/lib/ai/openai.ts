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

export async function chat(messages: ChatMessage[], studentContext?: string, studentId?: string): Promise<string> {
    const systemMessages: ChatMessage[] = [
        { role: 'system', content: SYSTEM_PROMPT },
    ];

    if (studentContext) {
        systemMessages.push({
            role: 'system',
            content: `Contexto do estudante (básico): ${studentContext}`,
        });
    }

    // Forçamos o ID do estudante no contexto se ele existir para as tools
    if (studentId) {
        systemMessages.push({
            role: 'system',
            content: `O ID do estudante no Supabase é: ${studentId}. Se precisar usar a ferramenta analyze_student_context ou submit_and_review_homework, use este ID.`,
        });
    }

    // 1. Obter a URL do nosso Servidor MCP Local
    const baseUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000';
    const mcpUrl = `${baseUrl}/api/mcp`;

    let mcpTools: any[] = [];
    try {
        const res = await fetch(mcpUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" })
        });
        const data = await res.json();
        if (data.result?.tools) {
            // Converter o formato de schemas do MCP para o formato do OpenAI Functions
            mcpTools = data.result.tools.map((t: any) => ({
                type: "function",
                function: {
                    name: t.name,
                    description: t.description,
                    parameters: t.inputSchema
                }
            }));
        }
    } catch (e) {
        console.error("Falha ao carregar tools do MCP:", e);
    }

    const currentMessages: any[] = [...systemMessages, ...messages];

    // Primeira chamada ao modelo
    let response = await openai.chat.completions.create({
        model: AI_MODELS.CHAT,
        messages: currentMessages,
        temperature: 0.7,
        max_tokens: 1000,
        tools: mcpTools.length > 0 ? mcpTools : undefined
    });

    let message = response.choices[0]?.message;

    // Loop de execução de Tools (Agentic Loop)
    while (message?.tool_calls && message.tool_calls.length > 0) {
        currentMessages.push(message);

        for (const toolCall of message.tool_calls) {
            const callData = toolCall as any;
            if (callData.type !== "function" || !callData.function) continue;

            const functionName = callData.function.name;
            const args = JSON.parse(callData.function.arguments);

            console.log(`[Agent] Chamando tool MCP: ${functionName} com args:`, args);

            try {
                // Invocar a tool no Servidor MCP
                const toolRes = await fetch(mcpUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        jsonrpc: "2.0",
                        id: 2,
                        method: "tools/call",
                        params: { name: functionName, arguments: args }
                    })
                });

                const toolData = await toolRes.json();
                const toolOutput = toolData.result?.content?.[0]?.text || "Erro na ferramenta.";

                currentMessages.push({
                    role: "tool",
                    tool_call_id: toolCall.id,
                    name: functionName,
                    content: toolOutput
                });
            } catch (error) {
                console.error(`Erro ao executar tool ${functionName}:`, error);
                currentMessages.push({
                    role: "tool",
                    tool_call_id: toolCall.id,
                    name: functionName,
                    content: "Erro interno ao executar a ferramenta."
                });
            }
        }

        // Chamar o modelo novamente com os resultados das tools
        response = await openai.chat.completions.create({
            model: AI_MODELS.CHAT,
            messages: currentMessages,
            temperature: 0.7,
            max_tokens: 1000,
            tools: mcpTools.length > 0 ? mcpTools : undefined
        });

        message = response.choices[0]?.message;
    }

    return message?.content || 'Desculpe, ocorreu um erro de processamento!';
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
