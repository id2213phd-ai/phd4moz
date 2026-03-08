import { NextRequest, NextResponse } from 'next/server';
import { generateMeetingPrep } from '@/lib/ai/openai';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
    try {
        // Authenticate user
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { meetingId } = body as { meetingId?: string };

        // Build student progress summary from DB
        const { data: profile } = await supabase
            .from('profiles')
            .select('full_name, level, total_xp, streak_days, wellbeing_score')
            .eq('id', user.id)
            .single();

        // Count completed tasks
        const { count: completedTasks } = await supabase
            .from('task_completions')
            .select('id', { count: 'exact', head: true })
            .eq('student_id', user.id);

        // Count earned badges
        const { count: badgesCount } = await supabase
            .from('student_badges')
            .select('id', { count: 'exact', head: true })
            .eq('student_id', user.id);

        const progressSummary = [
            `Estudante: ${profile?.full_name || 'Desconhecido'}`,
            `Nível ${profile?.level || 1} com ${profile?.total_xp || 0} XP`,
            `${completedTasks || 0} tarefas concluídas`,
            `${badgesCount || 0} badges conquistados`,
            `Streak: ${profile?.streak_days || 0} dias consecutivos`,
            `Índice de Bem-Estar: ${profile?.wellbeing_score || '—'}/10`,
        ].join('. ');

        const prep = await generateMeetingPrep(progressSummary);

        // If meetingId is provided, save AI prep to the meeting record
        if (meetingId) {
            await supabase
                .from('meetings')
                .update({ ai_prep_summary: prep })
                .eq('id', meetingId)
                .eq('student_id', user.id);
        }

        return NextResponse.json({
            preparation: prep,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Meeting prep error:', error);
        return NextResponse.json({ error: 'Failed to generate meeting prep' }, { status: 500 });
    }
}
