'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface AlertItem {
    id: string;
    full_name: string;
    level: 'high' | 'medium';
    title: string;
    desc: string;
    wellbeing_score: number;
    total_xp: number;
    last_active_at: string;
    resolved: boolean;
}

export default function AlertasPage() {
    const [filter, setFilter] = useState<'all' | 'high' | 'medium'>('all');
    const [list, setList] = useState<AlertItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadAlerts = async () => {
            const supabase = createClient();

            // Fetch students with medium or high risk
            const { data: riskStudents } = await supabase
                .from('profiles')
                .select('id, full_name, risk_status, wellbeing_score, total_xp, last_active_at, streak_days')
                .eq('role', 'student')
                .in('risk_status', ['high', 'medium'])
                .order('risk_status', { ascending: true });

            if (riskStudents) {
                const alerts: AlertItem[] = riskStudents.map(s => {
                    const wb = Number(s.wellbeing_score) || 5;
                    const daysSinceActive = s.last_active_at
                        ? Math.floor((Date.now() - new Date(s.last_active_at).getTime()) / (1000 * 60 * 60 * 24))
                        : 0;
                    const isHigh = s.risk_status === 'high';

                    let title = '';
                    let desc = '';

                    if (wb <= 3) {
                        title = `Bem-estar crítico: score ${wb}/10`;
                        desc = 'Score de bem-estar muito baixo. Pode necessitar de apoio urgente.';
                    } else if (daysSinceActive > 7) {
                        title = `Sem actividade há ${daysSinceActive} dias`;
                        desc = `Estudante não acedeu à plataforma há mais de uma semana.`;
                    } else if (wb <= 5) {
                        title = `Bem-estar reduzido: score ${wb}/10`;
                        desc = 'Score de bem-estar abaixo do ideal. Acompanhamento recomendado.';
                    } else {
                        title = 'Requer acompanhamento';
                        desc = 'Indicadores sugerem necessidade de atenção.';
                    }

                    return {
                        id: s.id,
                        full_name: s.full_name,
                        level: isHigh ? 'high' as const : 'medium' as const,
                        title,
                        desc,
                        wellbeing_score: wb,
                        total_xp: s.total_xp || 0,
                        last_active_at: s.last_active_at || '',
                        resolved: false,
                    };
                });

                setList(alerts);
            }

            setLoading(false);
        };

        loadAlerts();
    }, []);

    const resolve = async (id: string) => {
        // Mark as resolved in UI and update risk to low in DB
        const supabase = createClient();
        await supabase
            .from('profiles')
            .update({ risk_status: 'low' })
            .eq('id', id);

        setList(list.map(a => a.id === id ? { ...a, resolved: true } : a));
    };

    const filtered = list.filter(a => !a.resolved && (filter === 'all' || a.level === filter));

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
                    <h1>🚨 Alertas de Risco</h1>
                    <p className="subtitle">{list.filter(a => !a.resolved).length} alertas activos</p>
                </div>
            </div>
            <div className="page-body">
                <div className="tabs" style={{ marginBottom: '20px', width: 'fit-content' }}>
                    <button className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>Todos ({list.filter(a => !a.resolved).length})</button>
                    <button className={`tab ${filter === 'high' ? 'active' : ''}`} onClick={() => setFilter('high')}>🔴 Alto ({list.filter(a => a.level === 'high' && !a.resolved).length})</button>
                    <button className={`tab ${filter === 'medium' ? 'active' : ''}`} onClick={() => setFilter('medium')}>🟡 Médio ({list.filter(a => a.level === 'medium' && !a.resolved).length})</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {filtered.map((a) => (
                        <div key={a.id} className="glass-card" style={{ padding: '20px', borderLeft: `4px solid ${a.level === 'high' ? 'var(--rose-500)' : 'var(--amber-500)'}` }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                <span className={`badge ${a.level === 'high' ? 'badge-danger' : 'badge-warning'}`}>{a.level === 'high' ? '🔴 ALTO' : '🟡 MÉDIO'}</span>
                                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{a.full_name}</span>
                            </div>
                            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>{a.title}</h3>
                            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>{a.desc}</p>
                            <div style={{ display: 'flex', gap: '6px', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                                <span>💚 Bem-estar: {a.wellbeing_score}/10</span>
                                <span>·</span>
                                <span>⭐ {a.total_xp.toLocaleString()} XP</span>
                            </div>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                <button className="btn btn-success btn-sm" onClick={() => resolve(a.id)} style={{ marginLeft: 'auto' }}>✓ Resolver</button>
                            </div>
                        </div>
                    ))}
                    {filtered.length === 0 && (
                        <div className="glass-card empty-state">
                            <div className="empty-icon">✅</div>
                            <h3>Sem alertas</h3>
                            <p>Não existem alertas activos{filter !== 'all' ? ' nesta categoria' : ''}.</p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
