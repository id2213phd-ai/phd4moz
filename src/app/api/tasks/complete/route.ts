import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { taskId, action } = body as {
            taskId: string;
            action: 'complete' | 'undo';
        };

        if (!taskId) {
            return NextResponse.json({ error: 'taskId is required' }, { status: 400 });
        }

        // Get task points
        const { data: task, error: taskError } = await supabase
            .from('tasks')
            .select('points')
            .eq('id', taskId)
            .single();

        if (taskError || !task) {
            return NextResponse.json({ error: 'Task not found' }, { status: 404 });
        }

        const points = task.points || 10;

        if (action === 'complete') {
            // Check if already completed
            const { data: existing } = await supabase
                .from('task_completions')
                .select('id')
                .eq('task_id', taskId)
                .eq('student_id', user.id)
                .single();

            if (existing) {
                return NextResponse.json({ success: true, message: 'Already completed' });
            }

            // Insert completion
            await supabase
                .from('task_completions')
                .insert({
                    task_id: taskId,
                    student_id: user.id,
                    score: points,
                });

            // Add points to profile
            const { data: profile } = await supabase.from('profiles').select('total_xp').eq('id', user.id).single();
            if (profile) {
                await supabase.from('profiles').update({ total_xp: profile.total_xp + points }).eq('id', user.id);
            }

            return NextResponse.json({ success: true, action: 'completed', pointsEarned: points });
        } else {
            // Undo completion
            await supabase
                .from('task_completions')
                .delete()
                .eq('task_id', taskId)
                .eq('student_id', user.id);

            // Remove points from profile
            const { data: profile } = await supabase.from('profiles').select('total_xp').eq('id', user.id).single();
            if (profile) {
                const newXp = Math.max(0, profile.total_xp - points);
                await supabase.from('profiles').update({ total_xp: newXp }).eq('id', user.id);
            }

            return NextResponse.json({ success: true, action: 'undone', pointsRemoved: points });
        }
    } catch (error) {
        console.error('Task API error:', error);
        return NextResponse.json(
            { error: 'Failed to process task completion' },
            { status: 500 }
        );
    }
}
