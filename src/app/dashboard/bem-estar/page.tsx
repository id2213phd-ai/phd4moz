'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

interface Checkin {
    id: string;
    created_at: string;
    score: number;
    emoji: string | null;
    note: string | null;
}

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
    const router = useRouter();
    const [selectedEmoji, setSelectedEmoji] = useState<number | null>(null);
    const [note, setNote] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    // DB state
    const [history, setHistory] = useState<Checkin[]>([]);
    const [currentScore, setCurrentScore] = useState<number | null>(null);
    const [fetchingData, setFetchingData] = useState(true);

    useEffect(() => {
        const loadHistory = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Load profile score
            const { data: profile } = await supabase
                .from('profiles')
                .select('wellbeing_score')
                .eq('id', user.id)
                .single();

            if (profile?.wellbeing_score) {
                setCurrentScore(profile.wellbeing_score);
            }

            // Load check-in history
            const { data: checkins } = await supabase
                .from('wellbeing_checkins')
                .select('id, created_at, score, emoji, note')
                .eq('student_id', user.id)
                .order('created_at', { ascending: false })
                .limit(10);

            if (checkins) {
                setHistory(checkins);
            }

            setFetchingData(false);
        };

        loadHistory();
    }, []);

    const handleSubmit = async () => {
        if (selectedEmoji === null) return;

        setLoading(true);
        const emojiData = emojis[selectedEmoji];

        try {
            const res = await fetch('/api/ai/checkin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    score: emojiData.value,
                    emoji: emojiData.emoji,
                    note: note.trim()
                }),
            });

            if (res.ok) {
                setSubmitted(true);
                // Refresh data to show new checkin
                router.refresh();

                // Optimistically update history
                const newCheckin: Checkin = {
                    id: `temp-${Date.now()}`,
                    created_at: new Date().toISOString(),
                    score: emojiData.value,
                    emoji: emojiData.emoji,
                    note: note.trim() || null
                };
                setHistory(prev => [newCheckin, ...prev]);
                setCurrentScore(emojiData.value);
            } else {
                const errData = await res.json();
                console.error("Erro do servidor:", errData);
                alert("Não foi possível gravar o seu registo: O seu login pode ter expirado ou o browser está a bloquear o envio. Por favor, tente iniciar sessão novamente. (Erro: " + (errData.error || res.statusText) + ")");
            }
        } catch (error) {
            console.error('Error submitting check-in', error);
            alert("Erro de ligação: Não foi possível contactar o servidor. Se usa o Brave, desative os escudos para esta página.");
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' });
    };

    if (fetchingData) {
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
                    <h1>💚 Bem-Estar</h1>
                    <p className="subtitle">O seu bem-estar é essencial para o sucesso académico.</p>
                </div>
                {currentScore !== null && (
                    <span className="badge badge-success">Índice: {currentScore}/10</span>
                )}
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
                                        disabled={loading}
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
                                    disabled={loading}
                                ></textarea>
                            </div>

                            <button
                                className="btn btn-primary"
                                style={{ width: '100%' }}
                                onClick={handleSubmit}
                                disabled={selectedEmoji === null || loading}
                            >
                                {loading ? <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }}></span> : 'Enviar Check-in (+20 XP) ⭐'}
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
                            {history.length > 0 ? history.map((item) => (
                                <div key={item.id} className="alert-row">
                                    <span style={{ fontSize: '24px' }}>{item.emoji || '📅'}</span>
                                    <div className="alert-info">
                                        <h4>{formatDate(item.created_at)} · {item.score}/10</h4>
                                        <p>{item.note || 'Sem nota.'}</p>
                                    </div>
                                    <div className="progress-bar" style={{ width: '60px', height: '6px' }}>
                                        <div className="progress-fill" style={{
                                            width: `${item.score * 10}%`,
                                            background: item.score >= 7 ? 'var(--gradient-success)' : item.score >= 5 ? 'var(--gradient-warm)' : 'var(--gradient-danger)',
                                        }}></div>
                                    </div>
                                </div>
                            )) : (
                                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                    Ainda não fez nenhum check-in.
                                </div>
                            )}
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
                                Check-in frequente ajuda a manter o equilíbrio!
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
