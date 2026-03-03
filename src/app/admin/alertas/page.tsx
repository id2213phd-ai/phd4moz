'use client';

import { useState } from 'react';

const alerts = [
    { id: 1, student: 'Carlos Mutemba', level: 'high' as const, title: 'Sem actividade há 14 dias', desc: 'Estudante não acedeu à plataforma nas últimas 2 semanas.', aiInsight: 'Padrão de desengajamento gradual. Último check-in reportou score 4/10. Recomenda-se contacto urgente.', date: '28 Fev', actions: ['Contactar', 'Agendar reunião'], resolved: false },
    { id: 2, student: 'Fátima Langa', level: 'high' as const, title: 'Bem-estar: score 3/10', desc: 'Score muito baixo, mensagens indicam ansiedade elevada.', aiInsight: 'Tendência descendente em 4 semanas (7→5→4→3). Padrão de burnout académico.', date: '25 Fev', actions: ['Apoio psicológico', 'Ajustar carga'], resolved: false },
    { id: 3, student: 'Pedro Matsinhe', level: 'high' as const, title: 'Burnout detectado pela IA', desc: 'Sinais de exaustão nas interações com o Co-Mentor.', aiInsight: 'Frases como "não consigo avançar" com frequência crescente. Progresso caiu 80%.', date: '23 Fev', actions: ['Reunião com mentor', 'Rever plano'], resolved: false },
    { id: 4, student: 'Isabel Cossa', level: 'medium' as const, title: 'Atraso em tarefas', desc: '3 tarefas atrasadas dos Blocos 3 e 4.', aiInsight: 'Dúvidas sobre estratégias de busca. Pode beneficiar de sessão individual.', date: '20 Fev', actions: ['Sessão individual', 'Recursos'], resolved: false },
    { id: 5, student: 'João Sitoe', level: 'medium' as const, title: 'Faltou à sessão síncrona', desc: 'Ausência sem justificação na sessão do Bloco 4.', aiInsight: 'Primeira ausência. Redução de actividade gradual.', date: '18 Fev', actions: ['Verificar motivo'], resolved: false },
];

export default function AlertasPage() {
    const [filter, setFilter] = useState<'all' | 'high' | 'medium'>('all');
    const [list, setList] = useState(alerts);

    const resolve = (id: number) => setList(list.map(a => a.id === id ? { ...a, resolved: true } : a));
    const filtered = list.filter(a => !a.resolved && (filter === 'all' || a.level === filter));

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
                                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{a.student} · {a.date}</span>
                            </div>
                            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>{a.title}</h3>
                            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>{a.desc}</p>
                            <div style={{ padding: '12px', background: 'rgba(99, 102, 241, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99,102,241,0.1)', marginBottom: '12px' }}>
                                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary-400)' }}>🤖 Análise IA:</span>
                                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>{a.aiInsight}</p>
                            </div>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                {a.actions.map((act, i) => (<button key={i} className="btn btn-secondary btn-sm">{act}</button>))}
                                <button className="btn btn-success btn-sm" onClick={() => resolve(a.id)} style={{ marginLeft: 'auto' }}>✓ Resolver</button>
                            </div>
                        </div>
                    ))}
                    {filtered.length === 0 && (
                        <div className="glass-card empty-state">
                            <div className="empty-icon">✅</div>
                            <h3>Sem alertas</h3>
                            <p>Não existem alertas activos.</p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
