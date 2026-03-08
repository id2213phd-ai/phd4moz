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

            // Atomically add points to profile (race-condition safe)
            await supabase.rpc('increment_xp', {
                p_user_id: user.id,
                p_amount: points,
                p_reason: 'Tarefa concluída',
                p_source_type: 'task',
                p_source_id: taskId,
            });

            return NextResponse.json({ success: true, action: 'completed', pointsEarned: points });
        } else {
            // Undo completion
            await supabase
                .from('task_completions')
                .delete()
                .eq('task_id', taskId)
                .eq('student_id', user.id);

            // Atomically remove points from profile (negative amount, race-condition safe)
            await supabase.rpc('increment_xp', {
                p_user_id: user.id,
                p_amount: -points,
                p_reason: 'Tarefa desfeita',
                p_source_type: 'task',
                p_source_id: taskId,
            });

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
