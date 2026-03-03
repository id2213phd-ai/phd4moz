'use client';

export default function AdminPage() {
    return (
        <>
            <div className="page-header">
                <div>
                    <h1>📊 Painel de Gestão</h1>
                    <p className="subtitle">Visão geral do programa PhD4Moz</p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-secondary btn-sm">📥 Exportar Relatório</button>
                    <button className="btn btn-danger btn-sm" style={{ position: 'relative' }}>
                        🚨 Alertas
                        <span className="link-badge" style={{ background: 'var(--rose-600)', position: 'absolute', top: '-6px', right: '-6px' }}>3</span>
                    </button>
                </div>
            </div>

            <div className="page-body">
                {/* KPI Stats */}
                <div className="grid-stats animate-in" style={{ marginBottom: '24px' }}>
                    <div className="glass-card stat-card">
                        <div className="stat-icon primary">👩‍🎓</div>
                        <div className="stat-value">26</div>
                        <div className="stat-label">Estudantes Activos</div>
                        <div className="stat-change up">↑ 4 novos este mês</div>
                    </div>
                    <div className="glass-card stat-card">
                        <div className="stat-icon success">✅</div>
                        <div className="stat-value">78%</div>
                        <div className="stat-label">Taxa de Conclusão</div>
                        <div className="stat-change up">↑ 5% vs mês anterior</div>
                    </div>
                    <div className="glass-card stat-card">
                        <div className="stat-icon warning">💬</div>
                        <div className="stat-value">1.247</div>
                        <div className="stat-label">Interações com IA</div>
                        <div className="stat-change up">↑ 23% esta semana</div>
                    </div>
                    <div className="glass-card stat-card">
                        <div className="stat-icon danger">🚨</div>
                        <div className="stat-value" style={{ background: 'var(--gradient-danger)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>3</div>
                        <div className="stat-label">Alertas de Risco</div>
                        <div className="stat-change down">↑ 1 novo</div>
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
                                    <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--emerald-400)' }}>18</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                        <span className="risk-dot green"></span> Bom
                                    </div>
                                </div>
                                <div style={{ textAlign: 'center', flex: 1 }}>
                                    <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--amber-400)' }}>5</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                        <span className="risk-dot yellow"></span> Atenção
                                    </div>
                                </div>
                                <div style={{ textAlign: 'center', flex: 1 }}>
                                    <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--rose-400)' }}>3</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                        <span className="risk-dot red"></span> Risco
                                    </div>
                                </div>
                            </div>
                            <div className="progress-bar" style={{ height: '18px', borderRadius: 'var(--radius-md)', display: 'flex', overflow: 'hidden', background: 'transparent' }}>
                                <div style={{ width: '69%', background: 'var(--gradient-success)', borderRadius: 'var(--radius-md) 0 0 var(--radius-md)' }}></div>
                                <div style={{ width: '19%', background: 'var(--gradient-warm)' }}></div>
                                <div style={{ width: '12%', background: 'var(--gradient-danger)', borderRadius: '0 var(--radius-md) var(--radius-md) 0' }}></div>
                            </div>
                        </div>
                    </div>

                    {/* Well-being Trend */}
                    <div>
                        <div className="section-header">
                            <h3>💚 Bem-Estar Médio</h3>
                        </div>
                        <div className="glass-card" style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '16px' }}>
                                <span style={{ fontSize: '42px', fontWeight: 800, background: 'var(--gradient-success)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>7.4</span>
                                <span style={{ fontSize: '16px', color: 'var(--text-muted)' }}>/10</span>
                                <span className="badge badge-success" style={{ marginLeft: '8px' }}>↑ 0.3</span>
                            </div>
                            <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-end', height: '80px' }}>
                                {[5.8, 6.2, 6.5, 6.8, 7.0, 7.1, 7.4].map((val, i) => (
                                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                        <div style={{
                                            width: '100%',
                                            height: `${val * 8}px`,
                                            background: i === 6 ? 'var(--gradient-success)' : 'rgba(16, 185, 129, 0.2)',
                                            borderRadius: 'var(--radius-sm)',
                                            transition: 'height 1s ease',
                                        }}></div>
                                        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                                            {['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul'][i]}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid-2 animate-in animate-delay-2">
                    {/* Recent Alerts */}
                    <div>
                        <div className="section-header">
                            <h3>🚨 Alertas Recentes</h3>
                            <span className="section-action">Ver todos →</span>
                        </div>
                        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                            {[
                                { name: 'Carlos Mutemba', issue: 'Sem actividade há 14 dias', level: 'high', time: 'Há 2 dias' },
                                { name: 'Fátima Langa', issue: 'Check-in de bem-estar: score 3/10', level: 'high', time: 'Há 3 dias' },
                                { name: 'Pedro Matsinhe', issue: 'Risco de burnout detectado pela IA', level: 'high', time: 'Há 5 dias' },
                                { name: 'Isabel Cossa', issue: 'Atraso na submissão de tarefas', level: 'medium', time: 'Há 1 semana' },
                                { name: 'João Sitoe', issue: 'Não participou em sessão síncrona', level: 'medium', time: 'Há 1 semana' },
                            ].map((alert, i) => (
                                <div key={i} className="alert-row">
                                    <div className={`alert-indicator ${alert.level}`}></div>
                                    <div className="alert-info">
                                        <h4>{alert.name}</h4>
                                        <p>{alert.issue}</p>
                                    </div>
                                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{alert.time}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Top Students */}
                    <div>
                        <div className="section-header">
                            <h3>🌟 Top 5 Estudantes</h3>
                        </div>
                        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                            {[
                                { name: 'Maria Amade', clan: 'Malária', xp: 2450, streak: 7 },
                                { name: 'Luís Manhiça', clan: 'HIV', xp: 2380, streak: 5 },
                                { name: 'Ana Chissano', clan: 'TB', xp: 2210, streak: 6 },
                                { name: 'Sara Magaia', clan: 'Saúde Materna', xp: 2100, streak: 4 },
                                { name: 'Miguel Tembe', clan: 'Malária', xp: 1950, streak: 3 },
                            ].map((student, i) => (
                                <div key={i} className="alert-row" style={{ gap: '12px' }}>
                                    <div style={{
                                        width: '28px', height: '28px', borderRadius: '50%',
                                        background: i < 3 ? 'var(--gradient-primary)' : 'var(--bg-surface)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '12px', fontWeight: 800, color: i < 3 ? 'white' : 'var(--text-muted)',
                                    }}>
                                        {i + 1}
                                    </div>
                                    <div className="alert-info">
                                        <h4>{student.name}</h4>
                                        <p>Clã {student.clan} · {student.streak} dias consecutivos</p>
                                    </div>
                                    <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary-400)' }}>
                                        {student.xp.toLocaleString()} XP
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ORPHEUS Alignment */}
                <div style={{ marginTop: '24px' }} className="animate-in animate-delay-3">
                    <div className="section-header">
                        <h3>🏛️ Alinhamento ORPHEUS</h3>
                    </div>
                    <div className="grid-stats">
                        {[
                            { metric: 'Qualidade da Supervisão', value: '8.1/10', icon: '👨‍🏫', trend: 'up' },
                            { metric: 'Autonomia do Estudante', value: '7.5/10', icon: '🎯', trend: 'up' },
                            { metric: 'Integridade Académica', value: '9.2/10', icon: '🛡️', trend: 'up' },
                            { metric: 'Bem-Estar e Suporte', value: '7.4/10', icon: '💚', trend: 'up' },
                        ].map((item, i) => (
                            <div key={i} className="glass-card stat-card">
                                <div style={{ fontSize: '24px' }}>{item.icon}</div>
                                <div className="stat-value" style={{ fontSize: '22px' }}>{item.value}</div>
                                <div className="stat-label">{item.metric}</div>
                                <div className="stat-change up">↑ Tendência positiva</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}
