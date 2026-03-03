'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Profile {
    full_name: string;
    level: number;
    total_xp: number;
    streak_days: number;
    wellbeing_score: number;
}

interface Badge {
    id: string;
    badges: {
        name: string;
        icon: string;
    };
    earned_at: string;
}

interface Clan {
    id: string;
    name: string;
    icon: string;
    color: string;
    total_points: number;
    member_count: number;
}

interface Task {
    id: string;
    title: string;
    points: number;
    estimated_minutes: number;
    module?: string;
}

// Level thresholds and names
const LEVELS = [
    { min: 0, max: 500, name: 'Explorador Académico' },
    { min: 500, max: 1500, name: 'Investigador Iniciante' },
    { min: 1500, max: 3000, name: 'Pesquisador Atento' },
    { min: 3000, max: 5000, name: 'Investigador Dedicado' },
    { min: 5000, max: 10000, name: 'Académico Exemplar' },
];

const ALL_BADGES = [
    { icon: '🛡️', name: 'Guardião da Integridade' },
    { icon: '📊', name: 'Analista de Dados' },
    { icon: '✍️', name: 'Escritor Iniciante' },
    { icon: '🗣️', name: 'Comunicador' },
    { icon: '📖', name: 'Master da Revisão' },
    { icon: '🤝', name: 'Mentor de Pares' },
];

export default function DashboardPage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
    const [clans, setClans] = useState<Clan[]>([]);
    const [upcomingTasks, setUpcomingTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Load profile
            const { data: profileData } = await supabase
                .from('profiles')
                .select('full_name, level, total_xp, streak_days, wellbeing_score')
                .eq('id', user.id)
                .single();

            if (profileData) setProfile(profileData);

            // Load earned badges
            const { data: badgeData } = await supabase
                .from('student_badges')
                .select('id, earned_at, badges(name, icon)')
                .eq('student_id', user.id);

            if (badgeData) setEarnedBadges(badgeData as unknown as Badge[]);

            // Load clan ranking — aggregate via RPC or manual
            const { data: clanData } = await supabase
                .from('clans')
                .select('id, name, icon, color, total_points')
                .order('total_points', { ascending: false });

            if (clanData) {
                // Get member counts per clan
                const clansWithCounts = await Promise.all(
                    clanData.map(async (clan) => {
                        const { count } = await supabase
                            .from('profiles')
                            .select('id', { count: 'exact', head: true })
                            .eq('clan_id', clan.id);
                        return { ...clan, member_count: count || 0 };
                    })
                );
                setClans(clansWithCounts);
            }

            // Load upcoming tasks (pending only, limit 3)
            const { data: allTasks } = await supabase
                .from('tasks')
                .select('id, title, points, estimated_minutes');

            const { data: completions } = await supabase
                .from('task_completions')
                .select('task_id')
                .eq('student_id', user.id);

            if (allTasks) {
                const completedIds = new Set(completions?.map(c => c.task_id) || []);
                const pending = allTasks.filter(t => !completedIds.has(t.id)).slice(0, 3);
                setUpcomingTasks(pending as Task[]);
            }

            setLoading(false);
        };

        loadData();
    }, []);

    // Calculate XP progress
    const xp = profile?.total_xp || 0;
    const level = profile?.level || 1;
    const levelInfo = LEVELS[Math.min(level - 1, LEVELS.length - 1)];
    const xpProgress = levelInfo ? Math.min(((xp - levelInfo.min) / (levelInfo.max - levelInfo.min)) * 100, 100) : 0;

    // Build badges display — earned + locked
    const earnedNames = new Set(earnedBadges.map(b => b.badges?.name));
    const displayBadges = ALL_BADGES.map(b => ({
        ...b,
        earned: earnedNames.has(b.name),
    }));

    const firstName = profile?.full_name?.split(' ')[0] || 'Utilizador';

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
                    <h1>Olá, {firstName}! 👋</h1>
                    <p className="subtitle">Bem-vinda de volta ao seu espaço de mentoria digital.</p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-secondary btn-sm" style={{ position: 'relative' }}>
                        🔔
                        <span className="notif-dot"></span>
                    </button>
                    <button className="btn btn-primary btn-sm">💬 Falar com Mentor</button>
                </div>
            </div>

            <div className="page-body">
                {/* XP Bar */}
                <div className="xp-bar-container animate-in" style={{ marginBottom: '24px' }}>
                    <div className="xp-bar-header">
                        <div className="xp-level">
                            <span className="level-badge">Nível {level}</span>
                            <span className="level-name">{levelInfo?.name || 'Explorador'}</span>
                        </div>
                        <div className="xp-points">
                            <span>{xp.toLocaleString('pt-PT')}</span> / {levelInfo?.max?.toLocaleString('pt-PT') || '500'} XP
                        </div>
                    </div>
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${xpProgress}%` }}></div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid-stats animate-in animate-delay-1" style={{ marginBottom: '24px' }}>
                    <div className="glass-card stat-card">
                        <div className="stat-icon primary">📝</div>
                        <div className="stat-value">{xp}</div>
                        <div className="stat-label">XP Total</div>
                    </div>
                    <div className="glass-card stat-card">
                        <div className="stat-icon success">🏅</div>
                        <div className="stat-value">{earnedBadges.length}</div>
                        <div className="stat-label">Badges Conquistados</div>
                    </div>
                    <div className="glass-card stat-card">
                        <div className="stat-icon warning">🔥</div>
                        <div className="stat-value">{profile?.streak_days || 0}</div>
                        <div className="stat-label">Dias Consecutivos</div>
                        {(profile?.streak_days || 0) > 0 && (
                            <div className="stat-change up">Continua assim!</div>
                        )}
                    </div>
                    <div className="glass-card stat-card">
                        <div className="stat-icon danger">💚</div>
                        <div className="stat-value">{profile?.wellbeing_score || '—'}</div>
                        <div className="stat-label">Índice de Bem-Estar</div>
                    </div>
                </div>

                <div className="grid-2 animate-in animate-delay-2">
                    {/* Upcoming Tasks */}
                    <div>
                        <div className="section-header">
                            <h3>📋 Próximas Tarefas</h3>
                            <a href="/dashboard/tarefas" className="section-action" style={{ textDecoration: 'none' }}>Ver todas →</a>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {upcomingTasks.map((task) => (
                                <div key={task.id} className="glass-card task-card">
                                    <div className="task-check"></div>
                                    <div className="task-info">
                                        <h4>{task.title}</h4>
                                        <div className="task-meta" style={{ marginTop: '4px' }}>
                                            <span className="task-points">⭐ {task.points} XP</span>
                                            <span className="task-time">⏱ {task.estimated_minutes} min</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {upcomingTasks.length === 0 && (
                                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                    Nenhuma tarefa pendente! Bom trabalho. ✨
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Badges — real data */}
                    <div>
                        <div className="section-header">
                            <h3>🏆 Badges</h3>
                        </div>
                        <div className="grid-3" style={{ gap: '12px' }}>
                            {displayBadges.map((badge, i) => (
                                <div key={i} className="glass-card badge-card">
                                    <div className={`badge-icon ${badge.earned ? 'earned' : 'locked'}`}>
                                        {badge.icon}
                                    </div>
                                    <div className="badge-name">{badge.name}</div>
                                    <div className="badge-desc">{badge.earned ? 'Conquistado' : '🔒 Bloqueado'}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Clans — real data */}
                <div style={{ marginTop: '24px' }} className="animate-in animate-delay-3">
                    <div className="section-header">
                        <h3>⚔️ Clãs Científicos — Ranking</h3>
                    </div>
                    <div className="grid-stats">
                        {clans.length > 0 ? clans.map((clan, i) => (
                            <div key={clan.id} className="glass-card clan-card">
                                <div className="clan-icon" style={{ background: `${clan.color}26` }}>{clan.icon}</div>
                                <div className="clan-info">
                                    <h4>#{i + 1} Clã {clan.name}</h4>
                                    <p>{clan.member_count} membros</p>
                                </div>
                                <div className="clan-points">{clan.total_points.toLocaleString('pt-PT')}</div>
                            </div>
                        )) : (
                            <div className="glass-card" style={{ padding: '20px', textAlign: 'center', gridColumn: '1 / -1' }}>
                                <p style={{ color: 'var(--text-muted)' }}>Nenhum clã encontrado. Configure os clãs no Supabase.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
