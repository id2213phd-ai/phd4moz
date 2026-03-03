import { NextRequest, NextResponse } from 'next/server';
import { chat, ChatMessage } from '@/lib/ai/openai';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { messages, studentContext } = body as {
            messages: ChatMessage[];
            studentContext?: string;
        };

        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            return NextResponse.json(
                { error: 'Messages array is required' },
                { status: 400 }
            );
        }

        const response = await chat(messages, studentContext);

        return NextResponse.json({
            message: response,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Chat API error:', error);
        return NextResponse.json(
            { error: 'Failed to process chat message' },
            { status: 500 }
        );
    }
}
