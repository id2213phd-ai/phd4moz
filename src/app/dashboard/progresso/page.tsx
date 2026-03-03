'use client';

export default function ProgressoPage() {
    const levels = [
        { level: 1, name: 'Caloiro Científico', xp: 0, reached: true },
        { level: 2, name: 'Explorador Académico', xp: 500, reached: true },
        { level: 3, name: 'Investigador Iniciante', xp: 1000, reached: true },
        { level: 4, name: 'Investigador Dedicado', xp: 2000, reached: true },
        { level: 5, name: 'Académico Avançado', xp: 3000, reached: false },
        { level: 6, name: 'Especialista Emergente', xp: 4500, reached: false },
        { level: 7, name: 'Investigador Sénior', xp: 6000, reached: false },
        { level: 8, name: 'Mentor Potencial', xp: 8000, reached: false },
        { level: 9, name: 'Líder Científico', xp: 10000, reached: false },
        { level: 10, name: 'Mestre Académico', xp: 13000, reached: false },
    ];

    const badges = [
        { icon: '🛡️', name: 'Guardião da Integridade', desc: 'Completou módulo de ética e integridade', earned: true, date: '15 Fev 2026' },
        { icon: '📊', name: 'Analista de Dados', desc: 'Completou exercícios de análise com Python', earned: true, date: '20 Fev 2026' },
        { icon: '✍️', name: 'Escritor Iniciante', desc: 'Submeteu primeiro rascunho de secção', earned: true, date: '22 Fev 2026' },
        { icon: '🔍', name: 'Explorador da Literatura', desc: 'Completou 5 buscas bibliográficas', earned: true, date: '25 Fev 2026' },
        { icon: '💚', name: 'Guerreiro do Bem-Estar', desc: '4 check-ins consecutivos', earned: true, date: '28 Fev 2026' },
        { icon: '🗣️', name: 'Embaixador da Comunicação', desc: 'Completou módulo de comunicação multimodal', earned: false, date: null },
        { icon: '📖', name: 'Master da Revisão', desc: 'Completou revisão da literatura completa', earned: false, date: null },
        { icon: '🤝', name: 'Mentor de Pares', desc: 'Ajudou 5 colegas no fórum', earned: false, date: null },
        { icon: '🎯', name: 'Estratega da Tese', desc: 'Completou planeamento integral da tese', earned: false, date: null },
        { icon: '🌟', name: 'Académico Exemplar', desc: 'Completou todos os módulos do curso', earned: false, date: null },
    ];

    const moduleProgress = [
        { num: 1, name: 'Diagnóstico e Contrato', total: 5, done: 5, color: '#10b981' },
        { num: 2, name: 'Fundamentos da Escrita', total: 12, done: 9, color: '#6366f1' },
        { num: 3, name: 'Revisão da Literatura', total: 15, done: 7, color: '#8b5cf6' },
        { num: 4, name: 'Escrita de Secções', total: 20, done: 5, color: '#f59e0b' },
        { num: 5, name: 'Comunicação e Carreira', total: 8, done: 0, color: '#64748b' },
    ];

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
                            <span className="level-badge">Nível 4</span>
                            <span className="level-name">Investigador Dedicado</span>
                        </div>
                        <div className="xp-points">
                            <span>2.450</span> / 3.000 XP
                        </div>
                    </div>
                    <div className="progress-bar" style={{ height: '12px' }}>
                        <div className="progress-fill" style={{ width: '82%' }}></div>
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                        Faltam 550 XP para o nível 5 — "Académico Avançado" 🚀
                    </p>
                </div>

                {/* Level Timeline */}
                <div className="animate-in animate-delay-1" style={{ marginBottom: '24px' }}>
                    <div className="section-header">
                        <h3>📈 Níveis do Percurso</h3>
                    </div>
                    <div className="glass-card" style={{ padding: '24px', overflowX: 'auto' }}>
                        <div style={{ display: 'flex', gap: '0', minWidth: '800px', position: 'relative' }}>
                            {levels.map((lvl, i) => (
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
                                    {i < levels.length - 1 && (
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
                                        {lvl.xp.toLocaleString()} XP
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
                        {moduleProgress.map((mod) => (
                            <div key={mod.num} className="glass-card module-card">
                                <div className="module-number" style={{ background: mod.done === mod.total ? 'var(--gradient-success)' : `linear-gradient(135deg, ${mod.color}, ${mod.color}dd)` }}>
                                    {mod.num}
                                </div>
                                <div className="module-info" style={{ flex: 1 }}>
                                    <h4>{mod.name}</h4>
                                    <p>{mod.done} de {mod.total} tarefas concluídas</p>
                                    <div className="progress-bar" style={{ height: '6px' }}>
                                        <div className="progress-fill" style={{ width: `${(mod.done / mod.total) * 100}%`, background: `linear-gradient(90deg, ${mod.color}, ${mod.color}cc)` }}></div>
                                    </div>
                                </div>
                                <span className="badge badge-primary" style={{ alignSelf: 'center' }}>
                                    {Math.round((mod.done / mod.total) * 100)}%
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Badges Collection */}
                <div className="animate-in animate-delay-3">
                    <div className="section-header">
                        <h3>🎖️ Coleção de Badges ({badges.filter(b => b.earned).length}/{badges.length})</h3>
                    </div>
                    <div className="grid-stats" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
                        {badges.map((badge, i) => (
                            <div key={i} className="glass-card badge-card">
                                <div className={`badge-icon ${badge.earned ? 'earned' : 'locked'}`}>
                                    {badge.icon}
                                </div>
                                <div className="badge-name">{badge.name}</div>
                                <div className="badge-desc">
                                    {badge.earned ? badge.date : badge.desc}
                                </div>
                                {badge.earned && <span className="badge badge-success">✓ Conquistado</span>}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}
