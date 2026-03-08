'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Profile {
    level: number;
    total_xp: number;
}

interface Badge {
    id: string;
    name: string;
    description: string;
    icon: string;
}

interface EarnedBadge {
    badge_id: string;
    earned_at: string;
}

interface ModuleProgress {
    id: string;
    module_number: number;
    name: string;
    totalTasks: number;
    doneTasks: number;
}

// Level thresholds (consistent with dashboard)
const LEVELS = [
    { level: 1, min: 0, max: 500, name: 'Explorador Académico' },
    { level: 2, min: 500, max: 1500, name: 'Investigador Iniciante' },
    { level: 3, min: 1500, max: 3000, name: 'Pesquisador Atento' },
    { level: 4, min: 3000, max: 5000, name: 'Investigador Dedicado' },
    { level: 5, min: 5000, max: 7500, name: 'Académico Avançado' },
    { level: 6, min: 7500, max: 10000, name: 'Especialista Emergente' },
    { level: 7, min: 10000, max: 13000, name: 'Investigador Sénior' },
    { level: 8, min: 13000, max: 17000, name: 'Mentor Potencial' },
    { level: 9, min: 17000, max: 22000, name: 'Líder Científico' },
    { level: 10, min: 22000, max: 30000, name: 'Mestre Académico' },
];

// Color palette for modules
const MODULE_COLORS = ['#10b981', '#6366f1', '#8b5cf6', '#f59e0b', '#06b6d4'];

export default function ProgressoPage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [allBadges, setAllBadges] = useState<Badge[]>([]);
    const [earnedBadges, setEarnedBadges] = useState<EarnedBadge[]>([]);
    const [modules, setModules] = useState<ModuleProgress[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // 1. Load profile (level, total_xp)
            const { data: profileData } = await supabase
                .from('profiles')
                .select('level, total_xp')
                .eq('id', user.id)
                .single();

            if (profileData) setProfile(profileData);

            // 2. Load all badges (reference table)
            const { data: badgesData } = await supabase
                .from('badges')
                .select('id, name, description, icon')
                .order('created_at', { ascending: true });

            if (badgesData) setAllBadges(badgesData);

            // 3. Load earned badges for this user
            const { data: earnedData } = await supabase
                .from('student_badges')
                .select('badge_id, earned_at')
                .eq('student_id', user.id);

            if (earnedData) setEarnedBadges(earnedData);

            // 4. Load course modules
            const { data: modulesData } = await supabase
                .from('course_modules')
                .select('id, module_number, name')
                .order('module_number', { ascending: true });

            if (modulesData) {
                // 5. For each module, count total tasks and completed tasks
                const modulesWithProgress = await Promise.all(
                    modulesData.map(async (mod) => {
                        // Count total tasks in this module
                        const { count: totalTasks } = await supabase
                            .from('tasks')
                            .select('id', { count: 'exact', head: true })
                            .eq('module_id', mod.id);

                        // Count completed tasks for this user in this module
                        const { data: completedTasks } = await supabase
                            .from('task_completions')
                            .select('task_id, tasks!inner(module_id)')
                            .eq('student_id', user.id)
                            .eq('tasks.module_id', mod.id);

                        return {
                            ...mod,
                            totalTasks: totalTasks || 0,
                            doneTasks: completedTasks?.length || 0,
                        };
                    })
                );

                setModules(modulesWithProgress);
            }

            setLoading(false);
        };

        loadData();
    }, []);

    // Compute level info from XP
    const xp = profile?.total_xp || 0;
    const level = profile?.level || 1;
    const currentLevelInfo = LEVELS[Math.min(level - 1, LEVELS.length - 1)];
    const nextLevelInfo = LEVELS[Math.min(level, LEVELS.length - 1)];
    const xpProgress = currentLevelInfo
        ? Math.min(((xp - currentLevelInfo.min) / (currentLevelInfo.max - currentLevelInfo.min)) * 100, 100)
        : 0;
    const xpToNext = currentLevelInfo ? currentLevelInfo.max - xp : 0;

    // Build badges display
    const earnedBadgeIds = new Set(earnedBadges.map(b => b.badge_id));
    const earnedBadgeMap = new Map(earnedBadges.map(b => [b.badge_id, b.earned_at]));

    const displayBadges = allBadges.map(b => ({
        ...b,
        earned: earnedBadgeIds.has(b.id),
        date: earnedBadgeMap.get(b.id) || null,
    }));

    // Which levels are reached
    const reachedLevels = LEVELS.map(lvl => ({
        ...lvl,
        reached: xp >= lvl.min,
    }));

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
                    <h1>🏆 Progresso e Gamificação</h1>
                    <p className="subtitle">O seu percurso académico, passo a passo.</p>
                </div>
            </div>

            <div className="page-body">
                {/* Current Level & XP */}
                <div className="xp-bar-container animate-in" style={{ marginBottom: '24px' }}>
                    <div className="xp-bar-header">
                        <div className="xp-level">
                            <span className="level-badge">Nível {level}</span>
                            <span className="level-name">{currentLevelInfo?.name || 'Explorador'}</span>
                        </div>
                        <div className="xp-points">
                            <span>{xp.toLocaleString('pt-PT')}</span> / {currentLevelInfo?.max?.toLocaleString('pt-PT') || '500'} XP
                        </div>
                    </div>
                    <div className="progress-bar" style={{ height: '12px' }}>
                        <div className="progress-fill" style={{ width: `${xpProgress}%` }}></div>
                    </div>
                    {xpToNext > 0 && (
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                            Faltam {xpToNext.toLocaleString('pt-PT')} XP para o nível {level + 1} — &quot;{nextLevelInfo?.name}&quot; 🚀
                        </p>
                    )}
                </div>

                {/* Level Timeline */}
                <div className="animate-in animate-delay-1" style={{ marginBottom: '24px' }}>
                    <div className="section-header">
                        <h3>📈 Níveis do Percurso</h3>
                    </div>
                    <div className="glass-card" style={{ padding: '24px', overflowX: 'auto' }}>
                        <div style={{ display: 'flex', gap: '0', minWidth: '800px', position: 'relative' }}>
                            {reachedLevels.map((lvl, i) => (
                                <div key={i} style={{ flex: 1, textAlign: 'center', position: 'relative' }}>
                                    <div style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '50%',
                                        background: lvl.reached ? 'var(--gradient-primary)' : 'var(--bg-surface)',
                                        border: lvl.reached ? 'none' : '2px solid var(--border-color)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        margin: '0 auto 8px',
                                        fontSize: '14px',
                                        fontWeight: 800,
                                        color: lvl.reached ? 'white' : 'var(--text-muted)',
                                        position: 'relative',
                                        zIndex: 2,
                                    }}>
                                        {lvl.reached ? '✓' : lvl.level}
                                    </div>
                                    {i < reachedLevels.length - 1 && (
                                        <div style={{
                                            position: 'absolute',
                                            top: '18px',
                                            left: '50%',
                                            width: '100%',
                                            height: '2px',
                                            background: lvl.reached ? 'var(--primary-600)' : 'var(--border-color)',
                                            zIndex: 1,
                                        }}></div>
                                    )}
                                    <div style={{ fontSize: '11px', fontWeight: 700, color: lvl.reached ? 'var(--primary-400)' : 'var(--text-muted)' }}>
                                        {lvl.name}
                                    </div>
                                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>
                                        {lvl.min.toLocaleString()} XP
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Module Progress */}
                <div className="animate-in animate-delay-2" style={{ marginBottom: '24px' }}>
                    <div className="section-header">
                        <h3>📚 Progresso por Módulo</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {modules.map((mod, i) => {
                            const color = MODULE_COLORS[i % MODULE_COLORS.length];
                            const pct = mod.totalTasks > 0 ? Math.round((mod.doneTasks / mod.totalTasks) * 100) : 0;
                            return (
                                <div key={mod.id} className="glass-card module-card">
                                    <div className="module-number" style={{
                                        background: mod.doneTasks === mod.totalTasks && mod.totalTasks > 0
                                            ? 'var(--gradient-success)'
                                            : `linear-gradient(135deg, ${color}, ${color}dd)`
                                    }}>
                                        {mod.module_number}
                                    </div>
                                    <div className="module-info" style={{ flex: 1 }}>
                                        <h4>{mod.name}</h4>
                                        <p>
                                            {mod.totalTasks > 0
                                                ? `${mod.doneTasks} de ${mod.totalTasks} tarefas concluídas`
                                                : 'Nenhuma tarefa atribuída ainda'}
                                        </p>
                                        <div className="progress-bar" style={{ height: '6px' }}>
                                            <div className="progress-fill" style={{
                                                width: `${pct}%`,
                                                background: `linear-gradient(90deg, ${color}, ${color}cc)`
                                            }}></div>
                                        </div>
                                    </div>
                                    <span className="badge badge-primary" style={{ alignSelf: 'center' }}>
                                        {pct}%
                                    </span>
                                </div>
                            );
                        })}
                        {modules.length === 0 && (
                            <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                                <p style={{ color: 'var(--text-muted)' }}>Nenhum módulo encontrado.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Badges Collection */}
                <div className="animate-in animate-delay-3">
                    <div className="section-header">
                        <h3>🎖️ Coleção de Badges ({displayBadges.filter(b => b.earned).length}/{displayBadges.length})</h3>
                    </div>
                    <div className="grid-stats" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
                        {displayBadges.map((badge) => (
                            <div key={badge.id} className="glass-card badge-card">
                                <div className={`badge-icon ${badge.earned ? 'earned' : 'locked'}`}>
                                    {badge.icon}
                                </div>
                                <div className="badge-name">{badge.name}</div>
                                <div className="badge-desc">
                                    {badge.earned
                                        ? new Date(badge.date!).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' })
                                        : badge.description}
                                </div>
                                {badge.earned && <span className="badge badge-success">✓ Conquistado</span>}
                            </div>
                        ))}
                        {displayBadges.length === 0 && (
                            <div className="glass-card" style={{ padding: '20px', textAlign: 'center', gridColumn: '1 / -1' }}>
                                <p style={{ color: 'var(--text-muted)' }}>Nenhum badge disponível.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
