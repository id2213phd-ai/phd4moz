import { NextRequest, NextResponse } from 'next/server';
import { generateMeetingPrep } from '@/lib/ai/openai';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { progress } = body as { progress: string };

        if (!progress) {
            return NextResponse.json({ error: 'Progress data is required' }, { status: 400 });
        }

        const prep = await generateMeetingPrep(progress);

        return NextResponse.json({
            preparation: prep,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Meeting prep error:', error);
        return NextResponse.json({ error: 'Failed to generate meeting prep' }, { status: 500 });
    }
}
