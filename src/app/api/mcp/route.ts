import { z } from "zod";
import { createAdminClient } from "../../../lib/supabase/server";

const TOOLS_LIST = [
    {
        name: "ping",
        description: "Teste simples de conexão com o MCP",
        inputSchema: { type: "object", properties: {} }
    },
    {
        name: "analyze_student_context",
        description: "Resgata o perfil acadêmico, Nível/XP de gamificação, tarefas recentes e o estado de humor atual (wellbeing) do aluno para dar empatia à inteligência artificial.",
        inputSchema: {
            type: "object",
            properties: {
                studentId: { type: "string", description: "O UUID do estudante que a IA precisa analisar" }
            },
            required: ["studentId"]
        }
    },
    {
        name: "query_institutional_knowledge",
        description: "Busca o conteúdo pedagógico, acadêmico e institucional da PhD4Moz usando busca vetorial avançada (RAG). Use isto para embasar as orientações em dados oficiais.",
        inputSchema: {
            type: "object",
            properties: {
                query: { type: "string", description: "A dúvida ou termo sobre metodologia, regras, ou manuais que deseja buscar" }
            },
            required: ["query"]
        }
    },
    {
        name: "submit_and_review_homework",
        description: "Submete o material de uma tarefa ou artigo (ex: OmniInput) do aluno para revisão do Tutor. Use isto quando o aluno disser que terminou um texto ou uma atividade do roteiro assíncrono.",
        inputSchema: {
            type: "object",
            properties: {
                studentId: { type: "string", description: "UUID do aluno no Supabase" },
                taskId: { type: "string", description: "ID da tarefa referenciada (se houver alguma específica do roteiro)" },
                content: { type: "string", description: "Conteúdo textual do trabalho/homework enviado pelo aluno" }
            },
            required: ["studentId", "content"]
        }
    },
    {
        name: "trigger_async_agent_task",
        description: "Gatilho para iniciar uma tarefa demorada ou pesquisa profunda em background (Ex: Ler 10 PDFs, analisar bases de dados extensas). Retorna um Job ID.",
        inputSchema: {
            type: "object",
            properties: {
                studentId: { type: "string", description: "UUID do aluno no Supabase" },
                taskType: { type: "string", enum: ["deep_research", "pdf_analysis", "gamification_audit"], description: "Tipo de tarefa pesada" },
                promptPayload: { type: "object", description: "Os parâmetros ou prompt necessários para a tarefa" }
            },
            required: ["studentId", "taskType", "promptPayload"]
        }
    }
];

export async function POST(req: Request) {
    try {
        // Autenticação simples baseada em segredo
        const authHeader = req.headers.get('authorization') || req.headers.get('x-mcp-secret');
        const expectedSecret = process.env.MCP_API_SECRET;

        if (!expectedSecret || (authHeader !== `Bearer ${expectedSecret}` && authHeader !== expectedSecret)) {
            console.warn('[MCP] Unauthorized access attempt');
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const requestJson = await req.json();

        // 1. Endpoint: tools/list
        if (requestJson.method === "tools/list") {
            return Response.json({
                jsonrpc: "2.0",
                id: requestJson.id,
                result: { tools: TOOLS_LIST }
            });
        }

        // 2. Endpoint: tools/call
        if (requestJson.method === "tools/call") {
            const toolName = requestJson.params.name;
            const args = requestJson.params.arguments || {};
            let result: any = { content: [{ type: "text", text: "Ferramenta não encontrada ou não implementada." }] };

            if (toolName === "ping") {
                result = { content: [{ type: "text", text: "Pong do PhD4Moz MCP Server!" }] };
            }
            else if (toolName === "analyze_student_context") {
                const supabase = await createAdminClient();
                const studentId = args.studentId;

                const { data: profile } = await supabase.from('users_profiles').select('name, academic_level, thesis_theme').eq('id', studentId).single();
                const { data: gamification } = await supabase.from('user_gamification').select('level, xp, role_title').eq('user_id', studentId).single();
                const { data: wellbeing } = await supabase.from('wellbeing_checkins').select('mood, anxiety_level, energy_level, text_note, created_at')
                    .eq('user_id', studentId).order('created_at', { ascending: false }).limit(1).single();

                const context = {
                    aluno: profile?.name || "Desconhecido",
                    tema_tese: profile?.thesis_theme || "Não definido",
                    perfil_academico: profile?.academic_level || "Não definido",
                    status_gamificacao: gamification ? `Nível ${gamification.level} (${gamification.role_title} com ${gamification.xp} XP)` : "Sem dados gamificados",
                    estado_emocional_recente: wellbeing
                        ? `Último registro em ${wellbeing.created_at}. Humor: ${wellbeing.mood}, Ansiedade: ${wellbeing.anxiety_level}/10, Energia: ${wellbeing.energy_level}/10. Nota: "${wellbeing.text_note || ''}"`
                        : "Nenhum checkin emocional recente"
                };
                result = { content: [{ type: "text", text: JSON.stringify(context, null, 2) }] };
            }
            else if (toolName === "query_institutional_knowledge") {
                try {
                    const supabase = await createAdminClient();
                    const openAIUrl = "https://api.openai.com/v1/embeddings";
                    const embedRes = await fetch(openAIUrl, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ input: args.query, model: 'text-embedding-3-small' })
                    });
                    const embedData = await embedRes.json();
                    const embedding = embedData.data[0].embedding;

                    const { data: documents } = await supabase.rpc('match_omni_chunks', { query_embedding: embedding, match_threshold: 0.7, match_count: 5 });

                    if (!documents || documents.length === 0) {
                        result = { content: [{ type: "text", text: "Nenhum material de apoio encontrado na base de conhecimento sobre este tema." }] };
                    } else {
                        const formattedResults = documents.map((doc: any, i: number) => `[${i + 1}] Contexto: ${doc.content}`).join("\n\n");
                        result = { content: [{ type: "text", text: `Baseado no conhecimento institucional da PhD4Moz:\n\n${formattedResults}` }] };
                    }
                } catch (e) {
                    console.error("Erro na busca RAG do MCP:", e);
                    result = { content: [{ type: "text", text: "Erro ao acessar o acervo institucional. Baseie-se no senso comum acadêmico, mas com cautela." }] };
                }
            }
            else if (toolName === "submit_and_review_homework") {
                result = {
                    content: [{
                        type: "text",
                        text: `[SISTEMA]: Material submetido e registrado com sucesso. \n\nConteúdo do Aluno:\n"${args.content}"\n\nInstrução para você (Tutor AI): Analise este texto baseando-se no perfil cognitivo do aluno (se não tiver, use analyze_student_context). Avalie a metodologia e forneça um feedback estruturado (Elogio -> Correção Sugerida -> Próximo Passo). Se necessário, pesquise as regras na base de conhecimento institucional primeiro.`
                    }]
                };
            }
            else if (toolName === "trigger_async_agent_task") {
                const supabase = await createAdminClient();
                const { data: job, error } = await supabase
                    .from('agent_jobs')
                    .insert({
                        user_id: args.studentId,
                        task_type: args.taskType,
                        prompt_payload: args.promptPayload,
                        status: 'pending'
                    })
                    .select('id')
                    .single();

                if (error || !job) {
                    console.error("Erro ao criar agent_job:", error);
                    result = { content: [{ type: "text", text: "Erro ao enfileirar a tarefa. Tente de novo mais tarde." }] };
                } else {
                    result = {
                        content: [{
                            type: "text",
                            text: `[SISTEMA]: Trabalho '${args.taskType}' enfileirado com sucesso. Job ID: ${job.id}. O humano ou o aluno será notificado quando terminar.`
                        }]
                    };
                }
            }

            return Response.json({
                jsonrpc: "2.0",
                id: requestJson.id,
                result: result
            });
        }

        return Response.json({
            jsonrpc: "2.0",
            id: requestJson.id,
            error: { code: -32601, message: "Method not found" }
        });

    } catch (err) {
        console.error("Erro MCP:", err);
        return Response.json({ error: "Invalid Request" }, { status: 400 });
    }
}

