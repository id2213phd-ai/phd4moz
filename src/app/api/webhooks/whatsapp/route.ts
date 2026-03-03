import { NextRequest, NextResponse } from 'next/server';
import { chat } from '@/lib/ai/openai';

// WhatsApp Webhook (Twilio)
// Twilio sends incoming WhatsApp messages to this endpoint
// Configure in Twilio Console: https://console.twilio.com/

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();

        const from = formData.get('From') as string; // whatsapp:+258XXXXXXXXX
        const body = formData.get('Body') as string;
        const profileName = formData.get('ProfileName') as string;

        if (!body) {
            return new NextResponse(
                '<?xml version="1.0" encoding="UTF-8"?><Response><Message>Mensagem vazia recebida.</Message></Response>',
                { headers: { 'Content-Type': 'text/xml' } }
            );
        }

        console.log(`[WhatsApp] From: ${from} (${profileName}): ${body}`);

        // Process with AI
        const aiResponse = await chat(
            [{ role: 'user', content: body }],
            `Canal: WhatsApp. Estudante: ${profileName || 'Desconhecido'}. Telefone: ${from}. Mantenha respostas curtas e adequadas para WhatsApp (máximo 1500 caracteres).`
        );

        // Respond via Twilio TwiML
        const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${escapeXml(aiResponse)}</Message>
</Response>`;

        return new NextResponse(twiml, {
            headers: { 'Content-Type': 'text/xml' },
        });
    } catch (error) {
        console.error('[WhatsApp] Error:', error);
        return new NextResponse(
            '<?xml version="1.0" encoding="UTF-8"?><Response><Message>Desculpe, ocorreu um erro. Tente novamente.</Message></Response>',
            { headers: { 'Content-Type': 'text/xml' } }
        );
    }
}

// Twilio webhook verification (GET)
export async function GET() {
    return NextResponse.json({ status: 'ok', service: 'PhD4Moz WhatsApp Webhook' });
}

function escapeXml(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}
