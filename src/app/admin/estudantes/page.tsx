'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Student {
    id: string;
    full_name: string;
    email: string;
    area: string | null;
    clan_name: string | null;
    total_xp: number;
    level: number;
    risk_status: string;
    wellbeing_score: number;
    last_active_at: string | null;
    completedTasks: number;
    totalTasks: number;
}

export default function EstudantesPage() {
    const [filter, setFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all');
    const [search, setSearch] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
    const [students, setStudents] = useState<Student[]>([]);
    const [totalTasks, setTotalTasks] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadStudents = async () => {
            const supabase = createClient();

            // Get total number of tasks
            const { count: taskCount } = await supabase
                .from('tasks')
                .select('id', { count: 'exact', head: true });

            setTotalTasks(taskCount || 0);

            // Get all student profiles with clan join
            const { data: profiles } = await supabase
                .from('profiles')
                .select('id, full_name, email, area, total_xp, level, risk_status, wellbeing_score, last_active_at, clans(name)')
                .eq('role', 'student')
                .order('total_xp', { ascending: false });

            if (profiles) {
                // Get task completion counts per student
                const studentList: Student[] = await Promise.all(
                    profiles.map(async (p) => {
                        const { count: completedCount } = await supabase
                            .from('task_completions')
                            .select('id', { count: 'exact', head: true })
                            .eq('student_id', p.id);

                        return {
                            id: p.id,
                            full_name: p.full_name,
                            email: p.email,
                            area: p.area,
                            clan_name: p.clans && typeof p.clans === 'object' && 'name' in p.clans ? (p.clans as { name: string }).name : null,
                            total_xp: p.total_xp || 0,
                            level: p.level || 1,
                            risk_status: p.risk_status || 'low',
                            wellbeing_score: Number(p.wellbeing_score) || 5,
                            last_active_at: p.last_active_at,
                            completedTasks: completedCount || 0,
                            totalTasks: taskCount || 0,
                        };
                    })
                );

                setStudents(studentList);
            }

            setLoading(false);
        };

        loadStudents();
    }, []);

    const riskToColor = (risk: string) => {
        if (risk === 'high') return 'red';
        if (risk === 'medium') return 'yellow';
        return 'green';
    };

    const formatLastActive = (dateStr: string | null) => {
        if (!dateStr) return '—';
        const days = Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24));
        if (days === 0) return 'Hoje';
        if (days === 1) return 'Ontem';
        return `${days} dias`;
    };

    const filtered = students.filter(s => {
        const matchesFilter = filter === 'all' || s.risk_status === filter;
        const matchesSearch = s.full_name.toLowerCase().includes(search.toLowerCase()) ||
            (s.area || '').toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const selected = selectedStudent ? students.find(s => s.id === selectedStudent) : null;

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
                    <h1>👩‍🎓 Estudantes</h1>
                    <p className="subtitle">{students.length} estudantes registados</p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                        className="input-field"
                        placeholder="🔍 Pesquisar..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ width: '200px', padding: '8px 14px' }}
                    />
                </div>
            </div>

            <div className="page-body">
                <div className="tabs" style={{ marginBottom: '20px', width: 'fit-content' }}>
                    <button className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
                        Todos ({students.length})
                    </button>
                    <button className={`tab ${filter === 'low' ? 'active' : ''}`} onClick={() => setFilter('low')}>
                        🟢 Bom ({students.filter(s => s.risk_status === 'low').length})
                    </button>
                    <button className={`tab ${filter === 'medium' ? 'active' : ''}`} onClick={() => setFilter('medium')}>
                        🟡 Atenção ({students.filter(s => s.risk_status === 'medium').length})
                    </button>
                    <button className={`tab ${filter === 'high' ? 'active' : ''}`} onClick={() => setFilter('high')}>
                        🔴 Risco ({students.filter(s => s.risk_status === 'high').length})
                    </button>
                </div>

                <div style={{ display: 'flex', gap: '16px' }}>
                    {/* Table */}
                    <div style={{ flex: 1 }}>
                        <div className="glass-card" style={{ padding: 0, overflow: 'auto' }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Estado</th>
                                        <th>Nome</th>
                                        <th>Área</th>
                                        <th>Clã</th>
                                        <th>XP</th>
                                        <th>Bem-Estar</th>
                                        <th>Tarefas</th>
                                        <th>Última Atividade</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((s) => (
                                        <tr key={s.id} onClick={() => setSelectedStudent(s.id)} style={{ cursor: 'pointer' }}>
                                            <td><span className={`risk-dot ${riskToColor(s.risk_status)}`}></span></td>
                                            <td style={{ fontWeight: 600 }}>{s.full_name}</td>
                                            <td style={{ color: 'var(--text-secondary)' }}>{s.area || '—'}</td>
                                            <td>{s.clan_name ? <span className="badge badge-primary">{s.clan_name}</span> : '—'}</td>
                                            <td style={{ fontWeight: 700, color: 'var(--primary-400)' }}>{s.total_xp.toLocaleString()}</td>
                                            <td>
                                                <span style={{ color: s.wellbeing_score >= 7 ? 'var(--emerald-400)' : s.wellbeing_score >= 5 ? 'var(--amber-400)' : 'var(--rose-400)', fontWeight: 700 }}>
                                                    {s.wellbeing_score}/10
                                                </span>
                                            </td>
                                            <td>{s.completedTasks}/{s.totalTasks}</td>
                                            <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{formatLastActive(s.last_active_at)}</td>
                                        </tr>
                                    ))}
                                    {filtered.length === 0 && (
                                        <tr>
                                            <td colSpan={8} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                                                Nenhum estudante encontrado.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Student Detail Panel */}
                    {selected && (
                        <div className="glass-card" style={{ width: '320px', padding: '20px', flexShrink: 0, alignSelf: 'flex-start', position: 'sticky', top: '24px' }}>
                            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                                <div className="avatar avatar-xl" style={{ margin: '0 auto 12px', background: selected.risk_status === 'high' ? 'var(--gradient-danger)' : selected.risk_status === 'medium' ? 'var(--gradient-warm)' : 'var(--gradient-primary)' }}>
                                    {selected.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                </div>
                                <h3 style={{ fontSize: '16px' }}>{selected.full_name}</h3>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{selected.area || 'Sem área'}</p>
                                <span className={`badge ${selected.risk_status === 'high' ? 'badge-danger' : selected.risk_status === 'medium' ? 'badge-warning' : 'badge-success'}`} style={{ marginTop: '8px' }}>
                                    {selected.risk_status === 'high' ? '🔴 Risco' : selected.risk_status === 'medium' ? '🟡 Atenção' : '🟢 Bom'}
                                </span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Nível</span>
                                    <span style={{ fontWeight: 700 }}>{selected.level} · {selected.total_xp.toLocaleString()} XP</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Bem-Estar</span>
                                    <span style={{ fontWeight: 700, color: selected.wellbeing_score >= 7 ? 'var(--emerald-400)' : selected.wellbeing_score >= 5 ? 'var(--amber-400)' : 'var(--rose-400)' }}>{selected.wellbeing_score}/10</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Tarefas</span>
                                    <span style={{ fontWeight: 700 }}>{selected.completedTasks}/{selected.totalTasks}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Clã</span>
                                    <span style={{ fontWeight: 700 }}>{selected.clan_name || '—'}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Última Atividade</span>
                                    <span style={{ fontWeight: 700 }}>{formatLastActive(selected.last_active_at)}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
