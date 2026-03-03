'use client';

import { useState } from 'react';

const upcomingMeetings = [
    {
        id: 1,
        supervisor: 'Prof. Dr. João Nhachengo',
        date: '8 Março 2026',
        time: '10:00 - 11:00',
        type: 'Orientação Regular',
        status: 'scheduled',
    },
    {
        id: 2,
        supervisor: 'Prof.ª Dr.ª Ana Lemos',
        date: '15 Março 2026',
        time: '14:30 - 15:30',
        type: 'Revisão de Capítulo',
        status: 'scheduled',
    },
];

const pastMeetings = [
    {
        id: 3,
        supervisor: 'Prof. Dr. João Nhachengo',
        date: '22 Fevereiro 2026',
        summary: 'Discutimos a estrutura da secção de Métodos. O orientador sugeriu incluir mais detalhes sobre a amostragem e clarificar os critérios de inclusão. Acordámos que o rascunho completo deve estar pronto até 15 de Março.',
        actions: ['Finalizar critérios de inclusão/exclusão', 'Rever secção de amostragem', 'Preparar tabela de variáveis'],
        decisions: ['Usar STROBE checklist para o artigo', 'Focar em dados de Maputo e Nampula'],
    },
    {
        id: 4,
        supervisor: 'Prof.ª Dr.ª Ana Lemos',
        date: '15 Fevereiro 2026',
        summary: 'Revisão do capítulo de Introdução. A co-orientadora elogiou o contexto sobre Moçambique mas pediu mais referências internacionais. Sugeriu reorganizar a secção de objetivos.',
        actions: ['Adicionar 5-8 referências internacionais', 'Reorganizar objetivos (geral e específicos)', 'Rever gap statement'],
        decisions: ['Manter foco em saúde pública', 'Incluir dados do INS mais recentes'],
    },
];

export default function ReunioesPage() {
    const [selectedMeeting, setSelectedMeeting] = useState<number | null>(null);
    const [generatingPrep, setGeneratingPrep] = useState(false);
    const [prepGenerated, setPrepGenerated] = useState(false);

    const generatePrep = (meetingId: number) => {
        setGeneratingPrep(true);
        setSelectedMeeting(meetingId);
        setTimeout(() => {
            setGeneratingPrep(false);
            setPrepGenerated(true);
        }, 2000);
    };

    return (
        <>
            <div className="page-header">
                <div>
                    <h1>📅 Reuniões com Orientador</h1>
                    <p className="subtitle">Prepare e acompanhe as suas reuniões de supervisão.</p>
                </div>
                <button className="btn btn-primary btn-sm">+ Agendar Reunião</button>
            </div>

            <div className="page-body">
                {/* Upcoming Meetings */}
                <div className="animate-in" style={{ marginBottom: '24px' }}>
                    <div className="section-header">
                        <h3>📆 Próximas Reuniões</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {upcomingMeetings.map((meeting) => (
                            <div key={meeting.id} className="glass-card meeting-card">
                                <div className="meeting-header">
                                    <div>
                                        <h4 style={{ fontSize: '15px', fontWeight: 700 }}>{meeting.supervisor}</h4>
                                        <p className="meeting-date">📅 {meeting.date} · ⏰ {meeting.time}</p>
                                        <span className="badge badge-primary" style={{ marginTop: '4px', display: 'inline-flex' }}>{meeting.type}</span>
                                    </div>
                                    <div className="meeting-actions">
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => generatePrep(meeting.id)}
                                            disabled={generatingPrep}
                                        >
                                            {generatingPrep && selectedMeeting === meeting.id ? (
                                                <>
                                                    <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span>
                                                    A gerar...
                                                </>
                                            ) : (
                                                '🤖 Preparar com IA'
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {prepGenerated && selectedMeeting === meeting.id && (
                                    <div style={{ marginTop: '16px', padding: '16px', background: 'rgba(99, 102, 241, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99, 102, 241, 0.1)' }}>
                                        <h4 style={{ fontSize: '14px', color: 'var(--primary-400)', marginBottom: '12px' }}>📋 Preparação Gerada pelo Co-Mentor</h4>

                                        <div style={{ marginBottom: '12px' }}>
                                            <h5 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>Resumo de Progresso:</h5>
                                            <ul style={{ fontSize: '13px', color: 'var(--text-secondary)', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                <li>Completou 12 tarefas no último mês (+3 esta semana)</li>
                                                <li>Secção de Métodos: 60% completa</li>
                                                <li>Índice de Bem-Estar: 8.2/10 (estável)</li>
                                                <li>5 badges conquistados</li>
                                            </ul>
                                        </div>

                                        <div style={{ marginBottom: '12px' }}>
                                            <h5 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>Dúvidas a Discutir:</h5>
                                            <ul style={{ fontSize: '13px', color: 'var(--text-secondary)', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                <li>Validação do desenho de amostragem</li>
                                                <li>Critérios de inclusão para o estudo em Maputo</li>
                                                <li>Cronograma de submissão ao comité de ética</li>
                                            </ul>
                                        </div>

                                        <div>
                                            <h5 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>Propostas de Decisão:</h5>
                                            <ul style={{ fontSize: '13px', color: 'var(--text-secondary)', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                <li>Usar abordagem mixed-methods</li>
                                                <li>Primeira submissão ética até 30 de Março</li>
                                            </ul>
                                        </div>

                                        <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                                            <button className="btn btn-secondary btn-sm">📤 Enviar ao Orientador</button>
                                            <button className="btn btn-ghost btn-sm">✏️ Editar</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Past Meetings */}
                <div className="animate-in animate-delay-1">
                    <div className="section-header">
                        <h3>📝 Reuniões Anteriores</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {pastMeetings.map((meeting) => (
                            <div key={meeting.id} className="glass-card meeting-card">
                                <div className="meeting-header">
                                    <div>
                                        <h4 style={{ fontSize: '15px', fontWeight: 700 }}>{meeting.supervisor}</h4>
                                        <p className="meeting-date">📅 {meeting.date}</p>
                                    </div>
                                    <span className="badge badge-success">Concluída</span>
                                </div>

                                <div className="meeting-summary" style={{ marginTop: '12px' }}>
                                    {meeting.summary}
                                </div>

                                <div style={{ marginTop: '12px' }}>
                                    <h5 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>Ações acordadas:</h5>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        {meeting.actions.map((action, i) => (
                                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                                <div className="task-check completed" style={{ width: '18px', height: '18px' }}></div>
                                                {action}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ marginTop: '10px' }}>
                                    <h5 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>Decisões:</h5>
                                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                        {meeting.decisions.map((dec, i) => (
                                            <span key={i} className="badge badge-info">{dec}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}
