const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.resolve(__dirname, '.env.local') });

const SECRET = process.env.MCP_API_SECRET;
const URL = "http://localhost:3000/api/mcp";

async function runTests() {
    console.log("1. Testando sem autenticação...");
    const res1 = await fetch(URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "ping" } })
    });
    console.log(`Status 1: ${res1.status}`); // Deve ser 401

    console.log("\n2. Testando com autenticação correta...");
    const res2 = await fetch(URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${SECRET}`
        },
        body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "ping" } })
    });
    console.log(`Status 2: ${res2.status}`); // Deve ser 200
    const data2 = await res2.json();
    console.log("Resposta 2:", JSON.stringify(data2, null, 2));
}

runTests().catch(console.error);
