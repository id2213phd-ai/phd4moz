const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.resolve(__dirname, '.env.local') });

const apiKey = process.env.OPENAI_API_KEY;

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
