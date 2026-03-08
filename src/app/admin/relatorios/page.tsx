'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface ModuleReport {
    name: string;
    module_number: number;
    totalTasks: number;
    completions: number;
    studentCount: number;
    rate: number;
}

interface GamificationStats {
    totalXp: number;
    avgXp: number;
    topBadge: string | null;
    topClan: string | null;
    topClanPoints: number;
    longestStreak: number;
    longestStreakName: string | null;
}

interface ChannelStats {
    web: number;
    whatsapp: number;
    email: number;
}

export default function RelatoriosPage() {
    const [moduleData, setModuleData] = useState<ModuleReport[]>([]);
    const [gamification, setGamification] = useState<GamificationStats | null>(null);
    const [channels, setChannels] = useState<ChannelStats>({ web: 0, whatsapp: 0, email: 0 });
    const [totalModules, setTotalModules] = useState(0);
    const [totalTasksCreated, setTotalTasksCreated] = useState(0);
    const [totalBadgesEarned, setTotalBadgesEarned] = useState(0);
    const [totalCredentials, setTotalCredentials] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadReports = async () => {
            const supabase = createClient();

            // Count students
            const { count: studentCount } = await supabase
                .from('profiles')
                .select('id', { count: 'exact', head: true })
                .eq('role', 'student');

            const numStudents = studentCount || 1;

            // Total modules
            const { data: modules } = await supabase
                .from('course_modules')
                .select('id, module_number, name, sync_hours, async_hours')
                .order('module_number', { ascending: true });

            setTotalModules(modules?.length || 0);

            // Total tasks
            const { count: taskCount } = await supabase
                .from('tasks')
                .select('id', { count: 'exact', head: true });

            setTotalTasksCreated(taskCount || 0);

            // Total badges earned
            const { count: badgesEarned } = await supabase
                .from('student_badges')
                .select('id', { count: 'exact', head: true });

            setTotalBadgesEarned(badgesEarned || 0);

            // Total micro-credentials
            const { count: credCount } = await supabase
                .from('micro_credentials')
                .select('id', { count: 'exact', head: true });

            setTotalCredentials(credCount || 0);

            // Module completion stats
            if (modules) {
                const moduleReports: ModuleReport[] = await Promise.all(
                    modules.map(async (mod) => {
                        // Count tasks in this module
                        const { count: modTasks } = await supabase
                            .from('tasks')
                            .select('id', { count: 'exact', head: true })
                            .eq('module_id', mod.id);

                        // Count completions for tasks in this module
                        const { data: completions } = await supabase
                            .from('task_completions')
                            .select('task_id, tasks!inner(module_id)')
                            .eq('tasks.module_id', mod.id);

                        const totalPossible = (modTasks || 0) * numStudents;
                        const completionCount = completions?.length || 0;
                        const rate = totalPossible > 0 ? Math.round((completionCount / totalPossible) * 100) : 0;

                        return {
                            name: `Bloco ${mod.module_number}: ${mod.name}`,
                            module_number: mod.module_number,
                            totalTasks: modTasks || 0,
                            completions: completionCount,
                            studentCount: numStudents,
                            rate,
                        };
                    })
                );

                setModuleData(moduleReports);
            }

            // Gamification stats
            const { data: students } = await supabase
                .from('profiles')
                .select('full_name, total_xp, streak_days')
                .eq('role', 'student')
                .order('total_xp', { ascending: false });

            const { data: clans } = await supabase
                .from('clans')
                .select('name, total_points')
                .order('total_points', { ascending: false })
                .limit(1);

            // Most earned badge
            const { data: badgeStats } = await supabase
                .from('student_badges')
                .select('badge_id, badges(name, icon)')
                .limit(100);

            let topBadge: string | null = null;
            if (badgeStats && badgeStats.length > 0) {
                const badgeCounts = new Map<string, { count: number; name: string }>();
                for (const sb of badgeStats) {
                    const badge = sb.badges as unknown as { name: string; icon: string } | null;
                    if (badge) {
                        const key = sb.badge_id;
                        const existing = badgeCounts.get(key) || { count: 0, name: `${badge.icon} ${badge.name}` };
                        existing.count++;
                        badgeCounts.set(key, existing);
                    }
                }
                let maxCount = 0;
                badgeCounts.forEach((v) => {
                    if (v.count > maxCount) {
                        maxCount = v.count;
                        topBadge = v.name;
                    }
                });
            }

            if (students && students.length > 0) {
                const totalXp = students.reduce((sum, s) => sum + (s.total_xp || 0), 0);
                const bestStreak = students.reduce((best, s) => {
                    if ((s.streak_days || 0) > best.streak) {
                        return { streak: s.streak_days || 0, name: s.full_name };
                    }
                    return best;
                }, { streak: 0, name: '' });

                setGamification({
                    totalXp,
                    avgXp: Math.round(totalXp / students.length),
                    topBadge,
                    topClan: clans?.[0]?.name || null,
                    topClanPoints: clans?.[0]?.total_points || 0,
                    longestStreak: bestStreak.streak,
                    longestStreakName: bestStreak.name,
                });
            }

            // Channel distribution from messages
            const { data: msgs } = await supabase
                .from('messages')
                .select('channel');

            if (msgs && msgs.length > 0) {
                const ch = { web: 0, whatsapp: 0, email: 0 };
                for (const m of msgs) {
                    if (m.channel === 'whatsapp') ch.whatsapp++;
                    else if (m.channel === 'email') ch.email++;
                    else ch.web++;
                }
                const total = ch.web + ch.whatsapp + ch.email;
                if (total > 0) {
                    setChannels({
                        web: Math.round((ch.web / total) * 100),
                        whatsapp: Math.round((ch.whatsapp / total) * 100),
                        email: Math.round((ch.email / total) * 100),
                    });
                }
            }

            setLoading(false);
        };

        loadReports();
    }, []);

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    // Compute total hours
    const totalHours = totalModules > 0 ? '40h' : '0h';

    return (
        <>
            <div className="page-header">
                <div>
                    <h1>📈 Relatórios</h1>
                    <p className="subtitle">Análise e métricas do programa PhD4Moz</p>
                </div>
            </div>
            <div className="page-body">
                {/* Summary */}
                <div className="grid-stats animate-in" style={{ marginBottom: '24px' }}>
                    {[
                        { icon: '📚', label: 'Total de Módulos', value: totalModules.toString(), sub: `${totalHours} programa` },
                        { icon: '✅', label: 'Tarefas Criadas', value: totalTasksCreated.toString(), sub: '' },
                        { icon: '🏅', label: 'Badges Emitidos', value: totalBadgesEarned.toString(), sub: '' },
                        { icon: '📜', label: 'Micro-Credenciais', value: totalCredentials.toString(), sub: '' },
                    ].map((s, i) => (
                        <div key={i} className="glass-card stat-card">
                            <div style={{ fontSize: '24px' }}>{s.icon}</div>
                            <div className="stat-value">{s.value}</div>
                            <div className="stat-label">{s.label}</div>
                            {s.sub && <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{s.sub}</div>}
                        </div>
                    ))}
                </div>

                {/* Module Completion */}
                <div className="animate-in animate-delay-1" style={{ marginBottom: '24px' }}>
                    <div className="section-header">
                        <h3>📊 Conclusão por Módulo</h3>
                    </div>
                    <div className="glass-card" style={{ padding: '20px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {moduleData.length > 0 ? moduleData.map((m, i) => (
                                <div key={i}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                        <span style={{ fontSize: '14px', fontWeight: 600 }}>{m.name}</span>
                                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                            {m.totalTasks > 0 ? `${m.completions} conclusões · ${m.rate}%` : 'Sem tarefas'}
                                        </span>
                                    </div>
                                    <div className="progress-bar" style={{ height: '10px' }}>
                                        <div className="progress-fill" style={{ width: `${m.rate}%`, background: m.rate >= 80 ? 'var(--gradient-success)' : m.rate >= 40 ? 'var(--gradient-primary)' : m.rate > 0 ? 'var(--gradient-warm)' : 'var(--bg-surface)' }}></div>
                                    </div>
                                </div>
                            )) : (
                                <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>Sem dados de módulos.</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid-2 animate-in animate-delay-2" style={{ marginBottom: '24px' }}>
                    {/* Channel Usage */}
                    <div>
                        <div className="section-header"><h3>📱 Canais de Comunicação</h3></div>
                        <div className="glass-card" style={{ padding: '20px' }}>
                            {[
                                { channel: 'Dashboard Web', usage: channels.web, color: 'var(--primary-500)' },
                                { channel: 'WhatsApp', usage: channels.whatsapp, color: 'var(--emerald-500)' },
                                { channel: 'Email', usage: channels.email, color: 'var(--amber-500)' },
                            ].map((c, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 0' }}>
                                    <span style={{ fontSize: '14px', fontWeight: 600, width: '120px' }}>{c.channel}</span>
                                    <div className="progress-bar" style={{ flex: 1, height: '12px' }}>
                                        <div style={{ width: `${c.usage}%`, height: '100%', borderRadius: 'var(--radius-full)', background: c.color }}></div>
                                    </div>
                                    <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-secondary)', width: '40px' }}>{c.usage}%</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Gamification Stats */}
                    <div>
                        <div className="section-header"><h3>🏆 Gamificação</h3></div>
                        <div className="glass-card" style={{ padding: '20px' }}>
                            {gamification ? [
                                { label: 'XP Total Gerado', value: `${gamification.totalXp.toLocaleString('pt-PT')} XP` },
                                { label: 'Média por Estudante', value: `${gamification.avgXp.toLocaleString('pt-PT')} XP` },
                                { label: 'Badge Mais Comum', value: gamification.topBadge || '—' },
                                { label: 'Clã Líder', value: gamification.topClan ? `${gamification.topClan} (${gamification.topClanPoints.toLocaleString()} pts)` : '—' },
                                { label: 'Streak Mais Longo', value: gamification.longestStreak > 0 ? `${gamification.longestStreak} dias (${gamification.longestStreakName})` : '—' },
                            ].map((s, i) => (
                                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < 4 ? '1px solid var(--border-color)' : 'none' }}>
                                    <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{s.label}</span>
                                    <span style={{ fontSize: '13px', fontWeight: 700 }}>{s.value}</span>
                                </div>
                            )) : (
                                <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>Sem dados de gamificação.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
