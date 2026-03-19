const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
    console.log("1. Buscando um usuário na base...");
    const { data: users, error: profileErr } = await supabase.from('profiles').select('id').limit(1);

    if (profileErr || !users || users.length === 0) {
        console.log("Sem usuários (use mock ID se for apenas testar constraints, mas falhará devido à FK).");
        return;
    }
    const userId = users[0].id;
    console.log(`Usuário encontrado: ${userId}`);

    console.log("\n2. Chamando a Tool trigger_async_agent_task no MCP...");
    const SECRET = "phd4moz_mcp_auth_secret_2026_super_secure_key";
    const res = await fetch("http://localhost:3000/api/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${SECRET}` },
        body: JSON.stringify({
            jsonrpc: "2.0", id: 1, method: "tools/call",
            params: {
                name: "trigger_async_agent_task",
                arguments: { studentId: userId, taskType: "deep_research", promptPayload: { query: "Prevenção da Malária" } }
            }
        })
    });
    const data = await res.json();
    console.log("MCP Response:", JSON.stringify(data, null, 2));

    console.log("\n3. Chamando o endpoint do Worker (Background Job Processing)...");
    const resWorker = await fetch("http://localhost:3000/api/jobs/worker", {
        headers: { "Authorization": `Bearer ${SECRET}` }
    });
    const dataWorker = await resWorker.json();
    console.log("Worker Response:", JSON.stringify(dataWorker, null, 2));

    console.log("\n4. Verificando o estado do Job na base...");
    if (dataWorker.job_id) {
        const { data: jobInfo } = await supabase.from('agent_jobs').select('*').eq('id', dataWorker.job_id).single();
        console.log("Job atualizado no BD:", jobInfo);
    }
}

test().catch(console.error);
