'use client';

import { useState } from 'react';

const allTasks = [
    { id: 1, title: 'Revisar Introdução da Tese', desc: 'Reescrever a secção de contexto com foco em Moçambique', module: 'Bloco 4 · Escrita', points: 50, time: '30 min', done: false, priority: 'high' },
    { id: 2, title: 'Check-in Semanal de Bem-Estar', desc: 'Partilhar como se sente esta semana', module: 'Bem-Estar', points: 20, time: '5 min', done: false, priority: 'medium' },
    { id: 3, title: 'Completar Quiz de Ética', desc: 'Quiz sobre Declaração de Helsínquia e IRB', module: 'Bloco 2 · Fundamentos', points: 40, time: '15 min', done: false, priority: 'medium' },
    { id: 4, title: 'Preparar Resumo de Progresso', desc: 'Gerar resumo para a reunião com o orientador', module: 'Supervisão', points: 30, time: '20 min', done: false, priority: 'high' },
    { id: 5, title: 'Exercício de Busca Bibliográfica', desc: 'Praticar com PubMed e Scopus no contexto de saúde pública', module: 'Bloco 3 · Literatura', points: 35, time: '25 min', done: false, priority: 'low' },
    { id: 6, title: 'Mapear Conceitos Chave', desc: 'Criar mapa conceptual com tema da tese', module: 'Bloco 3 · Literatura', points: 45, time: '30 min', done: true, priority: 'medium' },
    { id: 7, title: 'Autoavaliação de Competências', desc: 'Avaliar progresso em redação e análise de dados', module: 'Bloco 1 · Diagnóstico', points: 25, time: '10 min', done: true, priority: 'low' },
    { id: 8, title: 'Exercício IMRyD - Métodos', desc: 'Redigir rascunho da secção de métodos', module: 'Bloco 4 · Escrita', points: 60, time: '40 min', done: true, priority: 'high' },
];

export default function TarefasPage() {
    const [tasks, setTasks] = useState(allTasks);
    const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('all');

    const toggleTask = (id: number) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
    };

    const filtered = tasks.filter(t => {
        if (filter === 'pending') return !t.done;
        if (filter === 'done') return t.done;
        return true;
    });

    const totalPoints = tasks.filter(t => t.done).reduce((sum, t) => sum + t.points, 0);
    const pendingCount = tasks.filter(t => !t.done).length;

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
                        Pendentes ({tasks.filter(t => !t.done).length})
                    </button>
                    <button className={`tab ${filter === 'done' ? 'active' : ''}`} onClick={() => setFilter('done')}>
                        Concluídas ({tasks.filter(t => t.done).length})
                    </button>
                </div>

                {/* Task List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {filtered.map((task) => (
                        <div key={task.id} className="glass-card task-card" onClick={() => toggleTask(task.id)}>
                            <div className={`task-check ${task.done ? 'completed' : ''}`}></div>
                            <div className="task-info">
                                <h4 style={{ textDecoration: task.done ? 'line-through' : 'none', opacity: task.done ? 0.6 : 1 }}>
                                    {task.title}
                                </h4>
                                <p>{task.desc}</p>
                                <div className="task-meta">
                                    <span className="badge badge-primary">{task.module}</span>
                                    <span className="task-points">⭐ {task.points} XP</span>
                                    <span className="task-time">⏱ {task.time}</span>
                                    {task.priority === 'high' && <span className="badge badge-danger">Prioridade Alta</span>}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
