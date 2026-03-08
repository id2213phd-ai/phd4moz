'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Meeting {
    id: string;
    supervisor_name: string;
    date: string;
    duration_minutes: number;
    meeting_type: string;
    status: 'scheduled' | 'completed' | 'cancelled';
    ai_prep_summary: string | null;
    post_meeting_notes: string | null;
    post_meeting_actions: string[];
}

export default function ReunioesPage() {
    const [upcomingMeetings, setUpcomingMeetings] = useState<Meeting[]>([]);
    const [pastMeetings, setPastMeetings] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState(true);
    const [generatingId, setGeneratingId] = useState<string | null>(null);
    const [showNewForm, setShowNewForm] = useState(false);
    const [formData, setFormData] = useState({
        supervisor_name: '',
        date: '',
        time: '',
        meeting_type: 'Orientação Regular',
    });
    const [saving, setSaving] = useState(false);

    const loadMeetings = async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: meetings } = await supabase
            .from('meetings')
            .select('id, supervisor_name, date, duration_minutes, meeting_type, status, ai_prep_summary, post_meeting_notes, post_meeting_actions')
            .eq('student_id', user.id)
            .order('date', { ascending: false });

        if (meetings) {
            const upcoming = meetings.filter(m => m.status === 'scheduled');
            const past = meetings.filter(m => m.status === 'completed');
            setUpcomingMeetings(upcoming as Meeting[]);
            setPastMeetings(past as Meeting[]);
        }

        setLoading(false);
    };

    useEffect(() => {
        loadMeetings();
    }, []);

    const generatePrep = async (meetingId: string) => {
        setGeneratingId(meetingId);

        try {
            const res = await fetch('/api/ai/meeting-prep', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ meetingId }),
            });

            if (res.ok) {
                const data = await res.json();
                // Update the meeting with the AI prep in local state
                setUpcomingMeetings(prev =>
                    prev.map(m =>
                        m.id === meetingId
                            ? { ...m, ai_prep_summary: data.preparation }
                            : m
                    )
                );
            } else {
                const err = await res.json();
                alert('Erro ao gerar preparação: ' + (err.error || 'Erro desconhecido'));
            }
        } catch (error) {
            console.error('Error generating prep:', error);
            alert('Erro de ligação ao servidor.');
        } finally {
            setGeneratingId(null);
        }
    };

    const handleCreateMeeting = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const dateTime = new Date(`${formData.date}T${formData.time}`).toISOString();

            const { error } = await supabase.from('meetings').insert({
                student_id: user.id,
                supervisor_name: formData.supervisor_name,
                date: dateTime,
                meeting_type: formData.meeting_type,
            });

            if (error) {
                alert('Erro ao agendar reunião: ' + error.message);
            } else {
                setShowNewForm(false);
                setFormData({ supervisor_name: '', date: '', time: '', meeting_type: 'Orientação Regular' });
                await loadMeetings();
            }
        } catch (error) {
            console.error('Error creating meeting:', error);
            alert('Erro ao criar reunião.');
        } finally {
            setSaving(false);
        }
    };

    const formatDate = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    const formatTime = (isoString: string) => {
        const date = new Date(isoString);
        const start = date.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
        const end = new Date(date.getTime() + 60 * 60 * 1000);
        const endStr = end.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
        return `${start} - ${endStr}`;
    };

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
                    <h1>📅 Reuniões com Orientador</h1>
                    <p className="subtitle">Prepare e acompanhe as suas reuniões de supervisão.</p>
                </div>
                <button
                    className="btn btn-primary btn-sm"
                    onClick={() => setShowNewForm(!showNewForm)}
                >
                    {showNewForm ? '✕ Cancelar' : '+ Agendar Reunião'}
                </button>
            </div>

            <div className="page-body">
                {/* New Meeting Form */}
                {showNewForm && (
                    <form
                        onSubmit={handleCreateMeeting}
                        className="glass-card animate-in"
                        style={{ padding: '24px', marginBottom: '24px' }}
                    >
                        <h3 style={{ marginBottom: '16px' }}>📝 Agendar Nova Reunião</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <div className="input-group">
                                <label className="input-label">Nome do Orientador</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    placeholder="Ex: Prof. Dr. João Silva"
                                    value={formData.supervisor_name}
                                    onChange={e => setFormData({ ...formData, supervisor_name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Tipo de Reunião</label>
                                <select
                                    className="input-field"
                                    value={formData.meeting_type}
                                    onChange={e => setFormData({ ...formData, meeting_type: e.target.value })}
                                >
                                    <option value="Orientação Regular">Orientação Regular</option>
                                    <option value="Revisão de Capítulo">Revisão de Capítulo</option>
                                    <option value="Defesa de Projecto">Defesa de Projecto</option>
                                    <option value="Discussão Metodológica">Discussão Metodológica</option>
                                </select>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Data</label>
                                <input
                                    type="date"
                                    className="input-field"
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Hora</label>
                                <input
                                    type="time"
                                    className="input-field"
                                    value={formData.time}
                                    onChange={e => setFormData({ ...formData, time: e.target.value })}
                                    required
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            className="btn btn-success"
                            style={{ marginTop: '16px' }}
                            disabled={saving}
                        >
                            {saving ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }}></span> : '✅ Agendar Reunião'}
                        </button>
                    </form>
                )}

                {/* Upcoming Meetings */}
                <div className="animate-in" style={{ marginBottom: '24px' }}>
                    <div className="section-header">
                        <h3>📆 Próximas Reuniões</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {upcomingMeetings.length > 0 ? upcomingMeetings.map((meeting) => (
                            <div key={meeting.id} className="glass-card meeting-card">
                                <div className="meeting-header">
                                    <div>
                                        <h4 style={{ fontSize: '15px', fontWeight: 700 }}>{meeting.supervisor_name}</h4>
                                        <p className="meeting-date">📅 {formatDate(meeting.date)} · ⏰ {formatTime(meeting.date)}</p>
                                        <span className="badge badge-primary" style={{ marginTop: '4px', display: 'inline-flex' }}>{meeting.meeting_type}</span>
                                    </div>
                                    <div className="meeting-actions">
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => generatePrep(meeting.id)}
                                            disabled={generatingId !== null}
                                        >
                                            {generatingId === meeting.id ? (
                                                <>
                                                    <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span>
                                                    A gerar...
                                                </>
                                            ) : meeting.ai_prep_summary ? (
                                                '🔄 Regenerar Preparação'
                                            ) : (
                                                '🤖 Preparar com IA'
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {meeting.ai_prep_summary && (
                                    <div style={{ marginTop: '16px', padding: '16px', background: 'rgba(99, 102, 241, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99, 102, 241, 0.1)' }}>
                                        <h4 style={{ fontSize: '14px', color: 'var(--primary-400)', marginBottom: '12px' }}>📋 Preparação Gerada pelo Co-Mentor</h4>
                                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                                            {meeting.ai_prep_summary}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )) : (
                            <div className="glass-card" style={{ padding: '30px', textAlign: 'center' }}>
                                <p style={{ fontSize: '28px', marginBottom: '8px' }}>📅</p>
                                <p style={{ color: 'var(--text-muted)' }}>Nenhuma reunião agendada. Clique em &quot;+ Agendar Reunião&quot; para criar uma.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Past Meetings */}
                {pastMeetings.length > 0 && (
                    <div className="animate-in animate-delay-1">
                        <div className="section-header">
                            <h3>📝 Reuniões Anteriores</h3>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {pastMeetings.map((meeting) => (
                                <div key={meeting.id} className="glass-card meeting-card">
                                    <div className="meeting-header">
                                        <div>
                                            <h4 style={{ fontSize: '15px', fontWeight: 700 }}>{meeting.supervisor_name}</h4>
                                            <p className="meeting-date">📅 {formatDate(meeting.date)}</p>
                                        </div>
                                        <span className="badge badge-success">Concluída</span>
                                    </div>

                                    {meeting.post_meeting_notes && (
                                        <div className="meeting-summary" style={{ marginTop: '12px' }}>
                                            {meeting.post_meeting_notes}
                                        </div>
                                    )}

                                    {meeting.ai_prep_summary && !meeting.post_meeting_notes && (
                                        <div style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                            <strong>Preparação IA:</strong> {meeting.ai_prep_summary.substring(0, 200)}...
                                        </div>
                                    )}

                                    {meeting.post_meeting_actions && meeting.post_meeting_actions.length > 0 && (
                                        <div style={{ marginTop: '12px' }}>
                                            <h5 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>Ações acordadas:</h5>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                {meeting.post_meeting_actions.map((action: string, i: number) => (
                                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                                        <div className="task-check completed" style={{ width: '18px', height: '18px' }}></div>
                                                        {action}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
