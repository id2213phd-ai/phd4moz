import { NextRequest, NextResponse } from 'next/server';
import { analyzeWellbeing } from '@/lib/ai/openai';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { score, note, emoji } = body as {
            score: number;
            note?: string;
            emoji?: string;
        };

        if (!score || score < 1 || score > 10) {
            return NextResponse.json(
                { error: 'Score must be between 1 and 10' },
                { status: 400 }
            );
        }

        // Analyze well-being with AI to determine risk level
        const analysis = await analyzeWellbeing(note || '', score);

        // Save to Supabase wellbeing_checkins
        // Valid risk_level enum values: 'low', 'medium', 'high'
        const riskLevelDb = analysis.riskLevel.toLowerCase() as 'low' | 'medium' | 'high';

        const { error: insertError } = await supabase
            .from('wellbeing_checkins')
            .insert({
                student_id: user.id,
                score,
                note,
                emoji,
                risk_level: riskLevelDb,
                ai_analysis: analysis.analysis,
            });

        if (insertError) {
            console.error('Failed to insert check-in:', insertError);
            return NextResponse.json({ error: 'Failed to save check-in' }, { status: 500 });
        }

        // Update profile wellbeing_score and risk_status
        // MVP: update the wellbeing_score to the latest score and sync the AI's risk assessment
        await supabase
            .from('profiles')
            .update({
                wellbeing_score: score,
                risk_status: riskLevelDb
            })
            .eq('id', user.id);

        // Atomically grant 20 XP for check-in (race-condition safe)
        await supabase.rpc('increment_xp', {
            p_user_id: user.id,
            p_amount: 20,
            p_reason: 'Check-in de bem-estar',
            p_source_type: 'checkin',
        });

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
