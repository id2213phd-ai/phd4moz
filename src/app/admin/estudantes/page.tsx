'use client';

import { useState } from 'react';

const students = [
    { id: 1, name: 'Maria Amade', email: 'maria.amade@ins.mz', area: 'Saúde Pública', clan: 'Malária', xp: 2450, level: 4, risk: 'green', wellbeing: 8.2, tasks: '12/20', lastActive: 'Hoje' },
    { id: 2, name: 'Luís Manhiça', email: 'luis.manhica@ins.mz', area: 'Epidemiologia', clan: 'HIV', xp: 2380, level: 4, risk: 'green', wellbeing: 7.8, tasks: '11/20', lastActive: 'Hoje' },
    { id: 3, name: 'Ana Chissano', email: 'ana.chissano@ins.mz', area: 'Microbiologia', clan: 'TB', xp: 2210, level: 4, risk: 'green', wellbeing: 8.0, tasks: '10/20', lastActive: 'Ontem' },
    { id: 4, name: 'Sara Magaia', email: 'sara.magaia@ins.mz', area: 'Saúde Materna', clan: 'Saúde Materna', xp: 2100, level: 3, risk: 'green', wellbeing: 7.5, tasks: '9/20', lastActive: 'Ontem' },
    { id: 5, name: 'Miguel Tembe', email: 'miguel.tembe@ins.mz', area: 'Farmacologia', clan: 'Malária', xp: 1950, level: 3, risk: 'green', wellbeing: 7.2, tasks: '8/20', lastActive: '2 dias' },
    { id: 6, name: 'Isabel Cossa', email: 'isabel.cossa@ins.mz', area: 'Nutrição', clan: 'Saúde Materna', xp: 1680, level: 3, risk: 'yellow', wellbeing: 6.0, tasks: '6/20', lastActive: '5 dias' },
    { id: 7, name: 'João Sitoe', email: 'joao.sitoe@ins.mz', area: 'Parasitologia', clan: 'Malária', xp: 1520, level: 3, risk: 'yellow', wellbeing: 5.8, tasks: '5/20', lastActive: '7 dias' },
    { id: 8, name: 'Carlos Mutemba', email: 'carlos.mutemba@ins.mz', area: 'Epidemiologia', clan: 'HIV', xp: 980, level: 2, risk: 'red', wellbeing: 4.0, tasks: '3/20', lastActive: '14 dias' },
    { id: 9, name: 'Fátima Langa', email: 'fatima.langa@ins.mz', area: 'Saúde Pública', clan: 'TB', xp: 850, level: 2, risk: 'red', wellbeing: 3.0, tasks: '3/20', lastActive: '10 dias' },
    { id: 10, name: 'Pedro Matsinhe', email: 'pedro.matsinhe@ins.mz', area: 'Bioestatística', clan: 'HIV', xp: 720, level: 2, risk: 'red', wellbeing: 3.5, tasks: '2/20', lastActive: '12 dias' },
];

export default function EstudantesPage() {
    const [filter, setFilter] = useState<'all' | 'green' | 'yellow' | 'red'>('all');
    const [search, setSearch] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<number | null>(null);

    const filtered = students.filter(s => {
        const matchesFilter = filter === 'all' || s.risk === filter;
        const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
            s.area.toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const selected = selectedStudent ? students.find(s => s.id === selectedStudent) : null;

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
                {/* Filters */}
                <div className="tabs" style={{ marginBottom: '20px', width: 'fit-content' }}>
                    <button className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
                        Todos ({students.length})
                    </button>
                    <button className={`tab ${filter === 'green' ? 'active' : ''}`} onClick={() => setFilter('green')}>
                        🟢 Bom ({students.filter(s => s.risk === 'green').length})
                    </button>
                    <button className={`tab ${filter === 'yellow' ? 'active' : ''}`} onClick={() => setFilter('yellow')}>
                        🟡 Atenção ({students.filter(s => s.risk === 'yellow').length})
                    </button>
                    <button className={`tab ${filter === 'red' ? 'active' : ''}`} onClick={() => setFilter('red')}>
                        🔴 Risco ({students.filter(s => s.risk === 'red').length})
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
                                            <td><span className={`risk-dot ${s.risk}`}></span></td>
                                            <td style={{ fontWeight: 600 }}>{s.name}</td>
                                            <td style={{ color: 'var(--text-secondary)' }}>{s.area}</td>
                                            <td><span className="badge badge-primary">{s.clan}</span></td>
                                            <td style={{ fontWeight: 700, color: 'var(--primary-400)' }}>{s.xp.toLocaleString()}</td>
                                            <td>
                                                <span style={{ color: s.wellbeing >= 7 ? 'var(--emerald-400)' : s.wellbeing >= 5 ? 'var(--amber-400)' : 'var(--rose-400)', fontWeight: 700 }}>
                                                    {s.wellbeing}/10
                                                </span>
                                            </td>
                                            <td>{s.tasks}</td>
                                            <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{s.lastActive}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Student Detail Panel */}
                    {selected && (
                        <div className="glass-card" style={{ width: '320px', padding: '20px', flexShrink: 0, alignSelf: 'flex-start', position: 'sticky', top: '24px' }}>
                            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                                <div className="avatar avatar-xl" style={{ margin: '0 auto 12px', background: selected.risk === 'red' ? 'var(--gradient-danger)' : selected.risk === 'yellow' ? 'var(--gradient-warm)' : 'var(--gradient-primary)' }}>
                                    {selected.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                </div>
                                <h3 style={{ fontSize: '16px' }}>{selected.name}</h3>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{selected.area}</p>
                                <span className={`badge ${selected.risk === 'red' ? 'badge-danger' : selected.risk === 'yellow' ? 'badge-warning' : 'badge-success'}`} style={{ marginTop: '8px' }}>
                                    {selected.risk === 'red' ? '🔴 Risco' : selected.risk === 'yellow' ? '🟡 Atenção' : '🟢 Bom'}
                                </span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Nível</span>
                                    <span style={{ fontWeight: 700 }}>{selected.level} · {selected.xp.toLocaleString()} XP</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Bem-Estar</span>
                                    <span style={{ fontWeight: 700, color: selected.wellbeing >= 7 ? 'var(--emerald-400)' : selected.wellbeing >= 5 ? 'var(--amber-400)' : 'var(--rose-400)' }}>{selected.wellbeing}/10</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Tarefas</span>
                                    <span style={{ fontWeight: 700 }}>{selected.tasks}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Clã</span>
                                    <span style={{ fontWeight: 700 }}>{selected.clan}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Última Atividade</span>
                                    <span style={{ fontWeight: 700 }}>{selected.lastActive}</span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
                                <button className="btn btn-primary btn-sm" style={{ width: '100%' }}>📧 Enviar Mensagem</button>
                                <button className="btn btn-secondary btn-sm" style={{ width: '100%' }}>📋 Ver Relatório Completo</button>
                                {selected.risk !== 'green' && (
                                    <button className="btn btn-danger btn-sm" style={{ width: '100%' }}>🚨 Escalar para Apoio</button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
