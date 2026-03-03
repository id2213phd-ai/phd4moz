import { NextRequest, NextResponse } from 'next/server';
import { analyzeWellbeing } from '@/lib/ai/openai';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { score, note, studentId } = body as {
            score: number;
            note?: string;
            studentId?: string;
        };

        if (!score || score < 1 || score > 10) {
            return NextResponse.json(
                { error: 'Score must be between 1 and 10' },
                { status: 400 }
            );
        }

        // Analyze well-being with AI
        const analysis = await analyzeWellbeing(note || '', score);

        // In production, save to Supabase and send alerts if high risk
        // const { data, error } = await supabase.from('wellbeing_checkins').insert({ ... });

        return NextResponse.json({
            success: true,
            score,
            riskLevel: analysis.riskLevel,
            analysis: analysis.analysis,
            pointsEarned: 20,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Check-in API error:', error);
        return NextResponse.json(
            { error: 'Failed to process check-in' },
            { status: 500 }
        );
    }
}
