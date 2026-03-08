const apiKey = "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";

async function testOpenAI() {
    try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "gpt-5-nano-2025-08-07",
                messages: [{ role: "system", content: "You are an analyzer. Output JSON: {\"riskLevel\": \"low\"}" }, { role: "user", content: "test" }],
                response_format: { type: "json_object" }
            })
        });
        const data = await res.json();
        console.log(JSON.stringify(data, null, 2));
    } catch (err) {
        console.error(err);
    }
}

testOpenAI();
