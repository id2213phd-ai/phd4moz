'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

interface Task {
    id: string;
    title: string;
    description: string;
    points: number;
    estimated_minutes: number;
    priority: string;
    done?: boolean;
}

// Fallback seed tasks in case DB is empty
const SEED_TASKS = [
    { title: 'Revisar Introdução da Tese', description: 'Reescrever a secção de contexto com foco em Moçambique', points: 50, estimated_minutes: 30, priority: 'high' },
    { title: 'Check-in Semanal de Bem-Estar', description: 'Partilhar como se sente esta semana', points: 20, estimated_minutes: 5, priority: 'medium' },
    { title: 'Completar Quiz de Ética', description: 'Quiz sobre Declaração de Helsínquia e IRB', points: 40, estimated_minutes: 15, priority: 'medium' },
    { title: 'Preparar Resumo de Progresso', description: 'Gerar resumo para a reunião com o orientador', points: 30, estimated_minutes: 20, priority: 'high' },
    { title: 'Exercício de Busca Bibliográfica', description: 'Praticar com PubMed e Scopus no contexto de saúde pública', points: 35, estimated_minutes: 25, priority: 'low' },
];

export default function TarefasPage() {
    const router = useRouter();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('all');
    const [loading, setLoading] = useState(true);
    const [togglingId, setTogglingId] = useState<string | null>(null);

    useEffect(() => {
        const fetchTasks = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // 1. Fetch all tasks
            const { data: allTasks } = await supabase
                .from('tasks')
                .select('id, title, description, points, estimated_minutes, priority');

            // Seed if empty (for MVP purposes)
            let currentTasks = allTasks || [];
            if (currentTasks.length === 0) {
                const { data: insertedTasks } = await supabase
                    .from('tasks')
                    .insert(SEED_TASKS)
                    .select();

                if (insertedTasks) {
                    currentTasks = insertedTasks;
                }
            }

            // 2. Fetch completed tasks for this user
            const { data: completions } = await supabase
                .from('task_completions')
                .select('task_id')
                .eq('student_id', user.id);

            const completedTaskIds = new Set(completions?.map(c => c.task_id) || []);

            // 3. Merge data
            const mergedTasks = currentTasks.map((t: any) => ({
                ...t,
                done: completedTaskIds.has(t.id)
            }));

            setTasks(mergedTasks);
            setLoading(false);
        };

        fetchTasks();
    }, []);

    const toggleTask = async (task: Task) => {
        if (togglingId) return;
        setTogglingId(task.id);

        const action = task.done ? 'undo' : 'complete';

        // Optimistic UI update
        setTasks(tasks.map(t => t.id === task.id ? { ...t, done: !t.done } : t));

        try {
            const res = await fetch('/api/tasks/complete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ taskId: task.id, action }),
            });

            if (!res.ok) {
                // Revert completely on generic failure
                setTasks(tasks.map(t => t.id === task.id ? { ...t, done: task.done } : t));
            } else {
                router.refresh();
            }
        } catch (error) {
            console.error('Failed to toggle task:', error);
            // Revert on catch
            setTasks(tasks.map(t => t.id === task.id ? { ...t, done: task.done } : t));
        } finally {
            setTogglingId(null);
        }
    };

    const filtered = tasks.filter(t => {
        if (filter === 'pending') return !t.done;
        if (filter === 'done') return t.done;
        return true;
    });

    const totalPoints = tasks.filter(t => t.done).reduce((sum, t) => sum + t.points, 0);
    const pendingCount = tasks.filter(t => !t.done).length;

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <>
            <div className="page-header">
                <div>
                    <h1>✅ Tarefas</h1>
                    <p className="subtitle">{pendingCount} tarefas pendentes · {totalPoints} XP ganhos</p>
                </div>
            </div>

            <div className="page-body">
                {/* Filters */}
                <div className="tabs" style={{ marginBottom: '20px', width: 'fit-content' }}>
                    <button className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
                        Todas ({tasks.length})
                    </button>
                    <button className={`tab ${filter === 'pending' ? 'active' : ''}`} onClick={() => setFilter('pending')}>
                        Pendentes ({pendingCount})
                    </button>
                    <button className={`tab ${filter === 'done' ? 'active' : ''}`} onClick={() => setFilter('done')}>
                        Concluídas ({tasks.length - pendingCount})
                    </button>
                </div>

                {/* Task List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {filtered.map((task) => (
                        <div
                            key={task.id}
                            className="glass-card task-card"
                            onClick={() => toggleTask(task)}
                            style={{
                                opacity: togglingId === task.id ? 0.7 : 1,
                                cursor: togglingId ? 'wait' : 'pointer'
                            }}
                        >
                            <div className={`task-check ${task.done ? 'completed' : ''}`}></div>
                            <div className="task-info">
                                <h4 style={{ textDecoration: task.done ? 'line-through' : 'none', opacity: task.done ? 0.6 : 1 }}>
                                    {task.title}
                                </h4>
                                <p>{task.description}</p>
                                <div className="task-meta">
                                    <span className="task-points">⭐ {task.points} XP</span>
                                    <span className="task-time">⏱ {task.estimated_minutes} min</span>
                                    {task.priority === 'high' && <span className="badge badge-danger">Prioridade Alta</span>}
                                </div>
                            </div>
                        </div>
                    ))}

                    {filtered.length === 0 && (
                        <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                            Nenhuma tarefa encontrada neste filtro.
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
