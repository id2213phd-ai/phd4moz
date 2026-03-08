'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface StudentSummary {
    id: string;
    full_name: string;
    total_xp: number;
    streak_days: number;
    risk_status: string;
    wellbeing_score: number;
    clan_name: string | null;
}

interface Alert {
    id: string;
    full_name: string;
    issue: string;
    level: 'high' | 'medium';
    time: string;
}

interface WellbeingPoint {
    month: string;
    avg: number;
}

export default function AdminPage() {
    const [totalStudents, setTotalStudents] = useState(0);
    const [completionRate, setCompletionRate] = useState(0);
    const [totalInteractions, setTotalInteractions] = useState(0);
    const [riskCount, setRiskCount] = useState(0);
    const [mediumRiskCount, setMediumRiskCount] = useState(0);
    const [lowRiskCount, setLowRiskCount] = useState(0);
    const [avgWellbeing, setAvgWellbeing] = useState(0);
    const [topStudents, setTopStudents] = useState<StudentSummary[]>([]);
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [wellbeingTrend, setWellbeingTrend] = useState<WellbeingPoint[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadAdmin = async () => {
            const supabase = createClient();

            // 1. Count students
            const { count: studentCount } = await supabase
                .from('profiles')
                .select('id', { count: 'exact', head: true })
                .eq('role', 'student');

            setTotalStudents(studentCount || 0);

            // 2. Count total messages (AI interactions)
            const { count: msgCount } = await supabase
                .from('messages')
                .select('id', { count: 'exact', head: true });

            setTotalInteractions(msgCount || 0);

            // 3. Get all student profiles for risk breakdown and top students
            const { data: students } = await supabase
                .from('profiles')
                .select('id, full_name, total_xp, streak_days, risk_status, wellbeing_score, clans(name)')
                .eq('role', 'student')
                .order('total_xp', { ascending: false });

            if (students && students.length > 0) {
                const high = students.filter(s => s.risk_status === 'high').length;
                const medium = students.filter(s => s.risk_status === 'medium').length;
                const low = students.filter(s => s.risk_status === 'low').length;
                setRiskCount(high);
                setMediumRiskCount(medium);
                setLowRiskCount(low);

                // Average wellbeing
                const scores = students.map(s => Number(s.wellbeing_score) || 0).filter(s => s > 0);
                if (scores.length > 0) {
                    setAvgWellbeing(Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10);
                }

                // Top 5 by XP
                const top5 = students.slice(0, 5).map(s => ({
                    id: s.id,
                    full_name: s.full_name,
                    total_xp: s.total_xp || 0,
                    streak_days: s.streak_days || 0,
                    risk_status: s.risk_status || 'low',
                    wellbeing_score: Number(s.wellbeing_score) || 0,
                    clan_name: s.clans && typeof s.clans === 'object' && 'name' in s.clans ? (s.clans as { name: string }).name : null,
                }));
                setTopStudents(top5);

                // Build alerts from students with risk issues
                const riskAlerts: Alert[] = [];
                for (const s of students) {
                    const wb = Number(s.wellbeing_score) || 5;
                    if (s.risk_status === 'high') {
                        riskAlerts.push({
                            id: s.id,
                            full_name: s.full_name,
                            issue: wb <= 3 ? `Check-in de bem-estar: score ${wb}/10` : 'Estado de risco identificado',
                            level: 'high',
                            time: '',
                        });
                    } else if (s.risk_status === 'medium') {
                        riskAlerts.push({
                            id: s.id,
                            full_name: s.full_name,
                            issue: 'Requer acompanhamento',
                            level: 'medium',
                            time: '',
                        });
                    }
                }
                setAlerts(riskAlerts.slice(0, 8));
            }

            // 4. Completion rate: tasks completed vs total tasks available * students
            const { count: totalTasks } = await supabase
                .from('tasks')
                .select('id', { count: 'exact', head: true });

            const { count: completions } = await supabase
                .from('task_completions')
                .select('id', { count: 'exact', head: true });

            if (totalTasks && totalTasks > 0 && (studentCount || 0) > 0) {
                const maxPossible = totalTasks * (studentCount || 1);
                setCompletionRate(Math.round(((completions || 0) / maxPossible) * 100));
            }

            // 5. Wellbeing trend — last 6 months aggregated check-ins
            const { data: checkins } = await supabase
                .from('wellbeing_checkins')
                .select('score, created_at')
                .order('created_at', { ascending: true });

            if (checkins && checkins.length > 0) {
                const monthMap = new Map<string, number[]>();
                for (const c of checkins) {
                    const d = new Date(c.created_at);
                    const key = d.toLocaleDateString('pt-PT', { month: 'short' });
                    if (!monthMap.has(key)) monthMap.set(key, []);
                    monthMap.get(key)!.push(c.score);
                }
                const trend: WellbeingPoint[] = [];
                monthMap.forEach((scores, month) => {
                    trend.push({
                        month,
                        avg: Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10,
                    });
                });
                setWellbeingTrend(trend.slice(-7));
            }

            setLoading(false);
        };

        loadAdmin();
    }, []);

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    const riskTotal = lowRiskCount + mediumRiskCount + riskCount;
    const lowPct = riskTotal > 0 ? Math.round((lowRiskCount / riskTotal) * 100) : 100;
    const medPct = riskTotal > 0 ? Math.round((mediumRiskCount / riskTotal) * 100) : 0;
    const highPct = riskTotal > 0 ? Math.round((riskCount / riskTotal) * 100) : 0;

    return (
        <>
            <div className="page-header">
                <div>
                    <h1>📊 Painel de Gestão</h1>
                    <p className="subtitle">Visão geral do programa PhD4Moz</p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {riskCount > 0 && (
                        <a href="/admin/alertas" className="btn btn-danger btn-sm" style={{ position: 'relative', textDecoration: 'none' }}>
                            🚨 Alertas
                            <span className="link-badge" style={{ background: 'var(--rose-600)', position: 'absolute', top: '-6px', right: '-6px' }}>{riskCount}</span>
                        </a>
                    )}
                </div>
            </div>

            <div className="page-body">
                {/* KPI Stats */}
                <div className="grid-stats animate-in" style={{ marginBottom: '24px' }}>
                    <div className="glass-card stat-card">
                        <div className="stat-icon primary">👩‍🎓</div>
                        <div className="stat-value">{totalStudents}</div>
                        <div className="stat-label">Estudantes Activos</div>
                    </div>
                    <div className="glass-card stat-card">
                        <div className="stat-icon success">✅</div>
                        <div className="stat-value">{completionRate}%</div>
                        <div className="stat-label">Taxa de Conclusão</div>
                    </div>
                    <div className="glass-card stat-card">
                        <div className="stat-icon warning">💬</div>
                        <div className="stat-value">{totalInteractions.toLocaleString('pt-PT')}</div>
                        <div className="stat-label">Interações com IA</div>
                    </div>
                    <div className="glass-card stat-card">
                        <div className="stat-icon danger">🚨</div>
                        <div className="stat-value" style={{ background: riskCount > 0 ? 'var(--gradient-danger)' : 'var(--gradient-success)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{riskCount}</div>
                        <div className="stat-label">Alertas de Risco</div>
                    </div>
                </div>

                <div className="grid-2 animate-in animate-delay-1" style={{ marginBottom: '24px' }}>
                    {/* Risk Overview */}
                    <div>
                        <div className="section-header">
                            <h3>🚦 Estado dos Estudantes</h3>
                        </div>
                        <div className="glass-card" style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                                <div style={{ textAlign: 'center', flex: 1 }}>
                                    <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--emerald-400)' }}>{lowRiskCount}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                        <span className="risk-dot green"></span> Bom
                                    </div>
                                </div>
                                <div style={{ textAlign: 'center', flex: 1 }}>
                                    <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--amber-400)' }}>{mediumRiskCount}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                        <span className="risk-dot yellow"></span> Atenção
                                    </div>
                                </div>
                                <div style={{ textAlign: 'center', flex: 1 }}>
                                    <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--rose-400)' }}>{riskCount}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                        <span className="risk-dot red"></span> Risco
                                    </div>
                                </div>
                            </div>
                            {riskTotal > 0 && (
                                <div className="progress-bar" style={{ height: '18px', borderRadius: 'var(--radius-md)', display: 'flex', overflow: 'hidden', background: 'transparent' }}>
                                    <div style={{ width: `${lowPct}%`, background: 'var(--gradient-success)', borderRadius: 'var(--radius-md) 0 0 var(--radius-md)' }}></div>
                                    {medPct > 0 && <div style={{ width: `${medPct}%`, background: 'var(--gradient-warm)' }}></div>}
                                    {highPct > 0 && <div style={{ width: `${highPct}%`, background: 'var(--gradient-danger)', borderRadius: '0 var(--radius-md) var(--radius-md) 0' }}></div>}
                                </div>
                            )}
                            {riskTotal === 0 && (
                                <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>Nenhum estudante registado.</p>
                            )}
                        </div>
                    </div>

                    {/* Well-being Trend */}
                    <div>
                        <div className="section-header">
                            <h3>💚 Bem-Estar Médio</h3>
                        </div>
                        <div className="glass-card" style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '16px' }}>
                                <span style={{ fontSize: '42px', fontWeight: 800, background: avgWellbeing >= 6 ? 'var(--gradient-success)' : avgWellbeing >= 4 ? 'var(--gradient-warm)' : 'var(--gradient-danger)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                                    {avgWellbeing > 0 ? avgWellbeing : '—'}
                                </span>
                                <span style={{ fontSize: '16px', color: 'var(--text-muted)' }}>/10</span>
                            </div>
                            {wellbeingTrend.length > 0 ? (
                                <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-end', height: '80px' }}>
                                    {wellbeingTrend.map((point, i) => (
                                        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                            <div style={{
                                                width: '100%',
                                                height: `${point.avg * 8}px`,
                                                background: i === wellbeingTrend.length - 1 ? 'var(--gradient-success)' : 'rgba(16, 185, 129, 0.2)',
                                                borderRadius: 'var(--radius-sm)',
                                                transition: 'height 1s ease',
                                            }}></div>
                                            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                                                {point.month}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Sem dados de check-in ainda.</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid-2 animate-in animate-delay-2">
                    {/* Recent Alerts */}
                    <div>
                        <div className="section-header">
                            <h3>🚨 Alertas Recentes</h3>
                            {alerts.length > 0 && (
                                <a href="/admin/alertas" className="section-action" style={{ textDecoration: 'none' }}>Ver todos →</a>
                            )}
                        </div>
                        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                            {alerts.length > 0 ? alerts.map((alert) => (
                                <div key={alert.id} className="alert-row">
                                    <div className={`alert-indicator ${alert.level}`}></div>
                                    <div className="alert-info">
                                        <h4>{alert.full_name}</h4>
                                        <p>{alert.issue}</p>
                                    </div>
                                </div>
                            )) : (
                                <div style={{ padding: '24px', textAlign: 'center' }}>
                                    <p style={{ color: 'var(--emerald-400)', fontWeight: 600 }}>✅ Sem alertas de risco</p>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '4px' }}>Todos os estudantes estão em bom estado.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Top Students */}
                    <div>
                        <div className="section-header">
                            <h3>🌟 Top {topStudents.length > 0 ? topStudents.length : ''} Estudantes</h3>
                        </div>
                        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                            {topStudents.length > 0 ? topStudents.map((student, i) => (
                                <div key={student.id} className="alert-row" style={{ gap: '12px' }}>
                                    <div style={{
                                        width: '28px', height: '28px', borderRadius: '50%',
                                        background: i < 3 ? 'var(--gradient-primary)' : 'var(--bg-surface)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '12px', fontWeight: 800, color: i < 3 ? 'white' : 'var(--text-muted)',
                                    }}>
                                        {i + 1}
                                    </div>
                                    <div className="alert-info">
                                        <h4>{student.full_name}</h4>
                                        <p>{student.clan_name ? `Clã ${student.clan_name} · ` : ''}{student.streak_days} dias consecutivos</p>
                                    </div>
                                    <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary-400)' }}>
                                        {student.total_xp.toLocaleString()} XP
                                    </span>
                                </div>
                            )) : (
                                <div style={{ padding: '24px', textAlign: 'center' }}>
                                    <p style={{ color: 'var(--text-muted)' }}>Nenhum estudante registado.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
