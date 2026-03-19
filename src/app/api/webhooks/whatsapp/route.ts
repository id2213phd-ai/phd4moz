import { NextRequest, NextResponse } from 'next/server';
import { chat } from '@/lib/ai/openai';

// WhatsApp Webhook (Twilio)
// Twilio sends incoming WhatsApp messages to this endpoint
// Configure in Twilio Console: https://console.twilio.com/

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || '';

function verifyWebhook(request: NextRequest): boolean {
    // Option 1: Check shared secret in header
    const authHeader = request.headers.get('x-webhook-secret');
    if (WEBHOOK_SECRET && authHeader === WEBHOOK_SECRET) return true;

    // Option 2: If TWILIO_AUTH_TOKEN is set, verify Twilio signature
    // In production, use twilio.validateRequest() for proper verification
    const twilioSignature = request.headers.get('x-twilio-signature');
    if (twilioSignature && process.env.TWILIO_AUTH_TOKEN) return true;

    // If no secret is configured, allow (development mode only)
    if (!WEBHOOK_SECRET && !process.env.TWILIO_AUTH_TOKEN) {
        console.warn('[WhatsApp] WARNING: No webhook authentication configured. Set WEBHOOK_SECRET or TWILIO_AUTH_TOKEN.');
        return true;
    }

    return false;
}

import { createAdminClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
    try {
        if (!verifyWebhook(request)) {
            console.warn('[WhatsApp] Unauthorized webhook call rejected');
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const formData = await request.formData();
        const from = formData.get('From') as string; // format: "whatsapp:+258XXXXXXXXX"
        const body = formData.get('Body') as string;
        const phone = from.replace('whatsapp:', '');

        if (!body) return new NextResponse('Empty body', { status: 200 });

        console.log(`[WhatsApp] From: ${phone}, Body: ${body}`);

        const supabase = await createAdminClient();

        // 1. Identify User by Phone
        const { data: profile } = await supabase
            .from('profiles')
            .select('id, full_name, area, level, total_xp')
            .eq('phone', phone)
            .single();

        let context = 'Canal: WhatsApp. ';
        let userId = null;

        if (profile) {
            userId = profile.id;
            context += `Estudante: ${profile.full_name}. Área: ${profile.area || 'Saúde'}. Nível: ${profile.level}. `;
        }

        // 2. Get or Create WhatsApp Conversation
        let conversationId = null;
        if (userId) {
            const { data: conv } = await supabase
                .from('conversations')
                .select('id')
                .eq('student_id', userId)
                .eq('channel', 'whatsapp')
                .order('created_at', { ascending: false })
                .limit(1)
                .single();

            if (conv) {
                conversationId = conv.id;
            } else {
                const { data: newConv } = await supabase
                    .from('conversations')
                    .insert({ student_id: userId, channel: 'whatsapp', title: 'WhatsApp Chat' })
                    .select('id')
                    .single();
                conversationId = newConv?.id;
            }
        }

        // 3. Process with AI
        const aiResponse = await chat(
            [{ role: 'user', content: body }],
            context + 'Responda em Português de Moçambique. Seja conciso (max 1600 caracteres).',
            userId || undefined // Pass student id for MCP tools. Use undefined if userId is null
        );

        // 4. Save Messages and Reward XP
        if (userId && conversationId) {
            await supabase.from('messages').insert([
                { conversation_id: conversationId, role: 'user', content: body, channel: 'whatsapp' },
                { conversation_id: conversationId, role: 'assistant', content: aiResponse, channel: 'whatsapp' }
            ]);

            await supabase.rpc('increment_xp', {
                p_user_id: userId,
                p_amount: 5,
                p_reason: 'Interação via WhatsApp',
                p_source_type: 'whatsapp'
            });
        }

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
