'use client';

import { useState } from 'react';

const checkinHistory = [
    { date: '28 Fev', emoji: '😊', score: 8, note: 'Boa semana, terminei um rascunho!' },
    { date: '21 Fev', emoji: '😐', score: 6, note: 'Semana normal, algum stress com prazos.' },
    { date: '14 Fev', emoji: '😓', score: 4, note: 'Muita pressão, dificuldade a dormir.' },
    { date: '7 Fev', emoji: '😊', score: 8, note: 'Reunião produtiva com orientador.' },
    { date: '31 Jan', emoji: '😄', score: 9, note: 'Excelente semana, publiquei poster!' },
    { date: '24 Jan', emoji: '😊', score: 7, note: 'Bom progresso na escrita.' },
];

const emojis = [
    { emoji: '😢', label: 'Muito Mal', value: 2 },
    { emoji: '😓', label: 'Mal', value: 4 },
    { emoji: '😐', label: 'Normal', value: 6 },
    { emoji: '😊', label: 'Bem', value: 8 },
    { emoji: '😄', label: 'Excelente', value: 10 },
];

const resources = [
    { icon: '🧘', title: 'Técnicas de Respiração', desc: 'Exercícios de 5 minutos para reduzir a ansiedade' },
    { icon: '📞', title: 'Linha de Apoio', desc: 'Contacto com serviço de apoio psicológico' },
    { icon: '👥', title: 'Círculo de Pares', desc: 'Grupo de apoio entre doutorandos' },
    { icon: '📖', title: 'Guia de Gestão de Tempo', desc: 'Estratégias para organizar trabalho e descanso' },
];

export default function BemEstarPage() {
    const [selectedEmoji, setSelectedEmoji] = useState<number | null>(null);
    const [note, setNote] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = () => {
        if (selectedEmoji !== null) {
            setSubmitted(true);
        }
    };

    return (
        <>
            <div className="page-header">
                <div>
                    <h1>💚 Bem-Estar</h1>
                    <p className="subtitle">O seu bem-estar é essencial para o sucesso académico.</p>
                </div>
                <span className="badge badge-success">Índice: 8.2/10</span>
            </div>

            <div className="page-body">
                {/* Weekly Check-in */}
                <div className="glass-card animate-in" style={{ padding: '28px', marginBottom: '24px' }}>
                    <h3 style={{ marginBottom: '4px' }}>🌟 Check-in Semanal</h3>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                        Como se sente esta semana? A sua resposta é confidencial.
                    </p>

                    {!submitted ? (
                        <>
                            <div className="wellbeing-emoji-scale">
                                {emojis.map((e, i) => (
                                    <button
                                        key={i}
                                        className={`emoji-option ${selectedEmoji === i ? 'selected' : ''}`}
                                        onClick={() => setSelectedEmoji(i)}
                                        title={e.label}
                                    >
                                        {e.emoji}
                                    </button>
                                ))}
                            </div>
                            {selectedEmoji !== null && (
                                <p style={{ textAlign: 'center', fontSize: '14px', color: 'var(--primary-400)', fontWeight: 600, marginBottom: '16px' }}>
                                    {emojis[selectedEmoji].label}
                                </p>
                            )}

                            <div className="input-group" style={{ marginBottom: '16px' }}>
                                <label className="input-label">Nota (opcional)</label>
                                <textarea
                                    className="input-field"
                                    placeholder="Como tem sido a sua semana? Algum desafio ou conquista?"
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    rows={3}
                                    style={{ minHeight: '80px' }}
                                ></textarea>
                            </div>

                            <button
                                className="btn btn-primary"
                                style={{ width: '100%' }}
                                onClick={handleSubmit}
                                disabled={selectedEmoji === null}
                            >
                                Enviar Check-in (+20 XP) ⭐
                            </button>
                        </>
                    ) : (
                        <div className="empty-state" style={{ padding: '30px' }}>
                            <div className="empty-icon">✅</div>
                            <h3>Check-in registado!</h3>
                            <p>Obrigado por partilhar. Ganhou 20 XP. Continue a cuidar de si. 💚</p>
                        </div>
                    )}
                </div>

                <div className="grid-2 animate-in animate-delay-1">
                    {/* History */}
                    <div>
                        <div className="section-header">
                            <h3>📊 Histórico</h3>
                        </div>
                        <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                            {checkinHistory.map((item, i) => (
                                <div key={i} className="alert-row">
                                    <span style={{ fontSize: '24px' }}>{item.emoji}</span>
                                    <div className="alert-info">
                                        <h4>{item.date} · {item.score}/10</h4>
                                        <p>{item.note}</p>
                                    </div>
                                    <div className="progress-bar" style={{ width: '60px', height: '6px' }}>
                                        <div className="progress-fill" style={{
                                            width: `${item.score * 10}%`,
                                            background: item.score >= 7 ? 'var(--gradient-success)' : item.score >= 5 ? 'var(--gradient-warm)' : 'var(--gradient-danger)',
                                        }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Resources */}
                    <div>
                        <div className="section-header">
                            <h3>🛟 Recursos de Apoio</h3>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {resources.map((res, i) => (
                                <div key={i} className="glass-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }}>
                                    <span style={{ fontSize: '28px' }}>{res.icon}</span>
                                    <div>
                                        <h4 style={{ fontSize: '14px', fontWeight: 700 }}>{res.title}</h4>
                                        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{res.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="glass-card" style={{ padding: '20px', marginTop: '16px', textAlign: 'center', background: 'rgba(16, 185, 129, 0.05)', borderColor: 'rgba(16, 185, 129, 0.15)' }}>
                            <p style={{ fontSize: '14px', color: 'var(--emerald-400)', fontWeight: 600 }}>
                                🏅 Badge &quot;Guerreiro do Bem-Estar&quot;
                            </p>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                                4/4 check-ins consecutivos — Conquistado! ✓
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
