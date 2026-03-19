/**
 * Script puro de teste para simular um cliente consumindo a nova Rota MCP.
 * Para testar, execute: npx ts-node tests/mcp-test-client.ts
 */

const NextJsMcpUrl = "http://localhost:3000/api/mcp";

async function testListTools() {
    console.log("=== Solicitando Lista de Tools ===");
    const res = await fetch(NextJsMcpUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            jsonrpc: "2.0",
            id: 1,
            method: "tools/list"
        })
    });
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
    console.log("\n");
}

async function testCallPingTool() {
    console.log("=== Chamando Tool 'ping' ===");
    const res = await fetch(NextJsMcpUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            jsonrpc: "2.0",
            id: 2,
            method: "tools/call",
            params: {
                name: "ping",
                arguments: {}
            }
        })
    });
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
    console.log("\n");
}

async function run() {
    try {
        await testListTools();
        await testCallPingTool();
    } catch (err) {
        console.error("Erro na comunicação com Servidor MCP:", err);
    }
}

run();
