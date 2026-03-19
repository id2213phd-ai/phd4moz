import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { chat } from '@/lib/ai/openai';

export const maxDuration = 60; // Max allowed for Vercel Hobby/Pro plan when doing heavy work

export async function GET(req: NextRequest) {
    // Esse endpoint serve como Worker simplificado. Em produção, ele pode ser chamado 
    // a cada minuto por um Vercel Cron ou manualmente pelo Supabase Webhook.

    // Autenticação básica do cron (opcional mas recomendada para Cron)
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.MCP_API_SECRET}`) {
        // Descomente a linha abaixo em produção para proteger o endpoint de curiosos
        // return new NextResponse('Unauthorized', { status: 401 });
    }

    const supabase = await createAdminClient();

    // 1. Busca os trabalhos pendentes (pegamos o mais antigo)
    const { data: job, error: fetchError } = await supabase
        .from('agent_jobs')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: true })
        .limit(1)
        .single();

    if (fetchError || !job) {
        return NextResponse.json({ status: 'ok', msg: 'No pending jobs found.' });
    }

    try {
        // 2. Marca como processando para evitar concorrência
        await supabase
            .from('agent_jobs')
            .update({ status: 'processing', updated_at: new Date().toISOString() })
            .eq('id', job.id);

        console.log(`[Worker] Starting job ${job.id} of type ${job.task_type} for user ${job.user_id}`);

        // 3. Executa a tarefa (Fake/Exemplo de lógica)
        let aiResult = "";

        if (job.task_type === "deep_research") {
            // Exemplo: Pedir ao GPT-4o para sumarizar algo muito grande passado no payload (Apenas Simulação)
            const prompt = job.prompt_payload?.query || "Pesquisar materiais profundos";
            aiResult = await chat(
                [{ role: 'user', content: `Faça uma pesquisa acadêmica complexa (Simulado): ${prompt}` }],
                "Você é o The Research Claw. Responda detalhadamente.",
                job.user_id
            );
        } else {
            // Fallback genérico
            await new Promise(resolve => setTimeout(resolve, 3000)); // Simulando delay
            aiResult = `Tarefa ${job.task_type} concluída com sucesso. Payload analisado: ${JSON.stringify(job.prompt_payload)}`;
        }

        // 4. Salva o resultado
        await supabase
            .from('agent_jobs')
            .update({
                status: 'completed',
                result: { summary: aiResult, timestamp: new Date().toISOString() },
                updated_at: new Date().toISOString()
            })
            .eq('id', job.id);

        console.log(`[Worker] Job ${job.id} completed.`);

        // 5. Opcional: Notificar o Aluno via WhatsApp ou Email
        // await notifyUserByWhatsApp(job.user_id, `Seu trabalho profundo terminou! \nResumo: ${aiResult.substring(0,100)}...`);

        return NextResponse.json({ status: 'success', job_id: job.id });

    } catch (e: any) {
        console.error(`[Worker] Job ${job.id} failed:`, e);

        await supabase
            .from('agent_jobs')
            .update({
                status: 'failed',
                result: { error: e.message || "Unknown error" },
                updated_at: new Date().toISOString()
            })
            .eq('id', job.id);

        return NextResponse.json({ status: 'error', error: e.message }, { status: 500 });
    }
}
