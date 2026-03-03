'use client';

export default function RelatoriosPage() {
    const moduleData = [
        { name: 'Bloco 1: Diagnóstico', enrolled: 26, completed: 24, rate: 92 },
        { name: 'Bloco 2: Fundamentos', enrolled: 26, completed: 18, rate: 69 },
        { name: 'Bloco 3: Literatura', enrolled: 26, completed: 10, rate: 38 },
        { name: 'Bloco 4: Escrita', enrolled: 26, completed: 5, rate: 19 },
        { name: 'Bloco 5: Comunicação', enrolled: 26, completed: 0, rate: 0 },
    ];

    return (
        <>
            <div className="page-header">
                <div>
                    <h1>📈 Relatórios</h1>
                    <p className="subtitle">Análise e métricas do programa PhD4Moz</p>
                </div>
                <button className="btn btn-primary btn-sm">📥 Exportar PDF</button>
            </div>
            <div className="page-body">
                {/* Summary */}
                <div className="grid-stats animate-in" style={{ marginBottom: '24px' }}>
                    {[
                        { icon: '📚', label: 'Total de Módulos', value: '5', sub: '40h programa' },
                        { icon: '✅', label: 'Tarefas Criadas', value: '60', sub: '20 por bloco' },
                        { icon: '🏅', label: 'Badges Emitidos', value: '87', sub: '10 tipos' },
                        { icon: '📜', label: 'Micro-Credenciais', value: '24', sub: '5 tipos' },
                    ].map((s, i) => (
                        <div key={i} className="glass-card stat-card">
                            <div style={{ fontSize: '24px' }}>{s.icon}</div>
                            <div className="stat-value">{s.value}</div>
                            <div className="stat-label">{s.label}</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{s.sub}</div>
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
                            {moduleData.map((m, i) => (
                                <div key={i}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                        <span style={{ fontSize: '14px', fontWeight: 600 }}>{m.name}</span>
                                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{m.completed}/{m.enrolled} · {m.rate}%</span>
                                    </div>
                                    <div className="progress-bar" style={{ height: '10px' }}>
                                        <div className="progress-fill" style={{ width: `${m.rate}%`, background: m.rate >= 80 ? 'var(--gradient-success)' : m.rate >= 40 ? 'var(--gradient-primary)' : m.rate > 0 ? 'var(--gradient-warm)' : 'var(--bg-surface)' }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid-2 animate-in animate-delay-2" style={{ marginBottom: '24px' }}>
                    {/* Channel Usage */}
                    <div>
                        <div className="section-header"><h3>📱 Canais de Comunicação</h3></div>
                        <div className="glass-card" style={{ padding: '20px' }}>
                            {[
                                { channel: 'Dashboard Web', usage: 45, color: 'var(--primary-500)' },
                                { channel: 'WhatsApp', usage: 35, color: 'var(--emerald-500)' },
                                { channel: 'Email', usage: 20, color: 'var(--amber-500)' },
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
                            {[
                                { label: 'XP Total Gerado', value: '34.680 XP' },
                                { label: 'Média por Estudante', value: '1.334 XP' },
                                { label: 'Badge Mais Comum', value: '🛡️ Guardião da Integridade' },
                                { label: 'Clã Líder', value: '🦟 Malária (12.450 pts)' },
                                { label: 'Streak Mais Longo', value: '14 dias (Ana Chissano)' },
                            ].map((s, i) => (
                                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < 4 ? '1px solid var(--border-color)' : 'none' }}>
                                    <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{s.label}</span>
                                    <span style={{ fontSize: '13px', fontWeight: 700 }}>{s.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ORPHEUS Report */}
                <div className="animate-in animate-delay-3">
                    <div className="section-header"><h3>🏛️ Relatório ORPHEUS</h3></div>
                    <div className="glass-card" style={{ padding: '24px' }}>
                        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>Indicadores de alinhamento com os padrões ORPHEUS para programas de doutoramento.</p>
                        <div className="grid-stats" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                            {[
                                { metric: 'Qualidade da Supervisão', score: 8.1, target: 8.0, icon: '👨‍🏫' },
                                { metric: 'Autonomia', score: 7.5, target: 7.0, icon: '🎯' },
                                { metric: 'Integridade', score: 9.2, target: 8.5, icon: '🛡️' },
                                { metric: 'Bem-Estar', score: 7.4, target: 7.0, icon: '💚' },
                                { metric: 'Competências Transferíveis', score: 6.8, target: 7.0, icon: '📊' },
                                { metric: 'Comunicação Científica', score: 5.5, target: 7.0, icon: '📢' },
                            ].map((m, i) => (
                                <div key={i} style={{ padding: '12px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '24px', marginBottom: '6px' }}>{m.icon}</div>
                                    <div style={{ fontSize: '20px', fontWeight: 800, color: m.score >= m.target ? 'var(--emerald-400)' : 'var(--amber-400)' }}>{m.score}</div>
                                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Meta: {m.target}</div>
                                    <div style={{ fontSize: '12px', fontWeight: 600, marginTop: '4px' }}>{m.metric}</div>
                                    <span className={`badge ${m.score >= m.target ? 'badge-success' : 'badge-warning'}`} style={{ marginTop: '6px' }}>
                                        {m.score >= m.target ? '✓ Atingido' : '⚠ Em progresso'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
