import { NextRequest, NextResponse } from 'next/server';
import { chat } from '@/lib/ai/openai';

// Email Webhook
// For inbound emails, you can use:
// 1. Nodemailer (Gmail SMTP) for sending emails
// 2. A webhook service like CloudMailin or mailgun for receiving

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || '';

export async function POST(request: NextRequest) {
    try {
        // Verify webhook authentication
        const authHeader = request.headers.get('x-webhook-secret') || request.headers.get('authorization');
        if (WEBHOOK_SECRET && authHeader !== WEBHOOK_SECRET && authHeader !== `Bearer ${WEBHOOK_SECRET}`) {
            console.warn('[Email] Unauthorized webhook call rejected');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        if (!WEBHOOK_SECRET) {
            console.warn('[Email] WARNING: No WEBHOOK_SECRET configured. Set it in .env.local for production.');
        }

        const body = await request.json();
        const { from, subject, text, studentName } = body as {
            from: string;
            subject: string;
            text: string;
            studentName?: string;
        };

        if (!text) {
            return NextResponse.json({ error: 'Email text is required' }, { status: 400 });
        }

        console.log(`[Email] From: ${from}, Subject: ${subject}`);

        // Process with AI
        const aiResponse = await chat(
            [{ role: 'user', content: `Assunto: ${subject}\n\n${text}` }],
            `Canal: Email. Estudante: ${studentName || from}. Pode usar respostas mais detalhadas por ser email. Formate com parágrafos claros.`
        );

        // In production, send email reply using Nodemailer
        // await sendEmail(from, `Re: ${subject}`, aiResponse);

        return NextResponse.json({
            success: true,
            response: aiResponse,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('[Email] Error:', error);
        return NextResponse.json(
            { error: 'Failed to process email' },
            { status: 500 }
        );
    }
}

export async function GET() {
    return NextResponse.json({ status: 'ok', service: 'PhD4Moz Email Webhook' });
}
