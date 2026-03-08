'use client';

import { useState, useRef, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import React from 'react';

// Safe markdown bold rendering — no dangerouslySetInnerHTML
function renderSafeLine(line: string): React.ReactNode[] {
    const parts: React.ReactNode[] = [];
    const regex = /\*\*(.*?)\*\*/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(line)) !== null) {
        if (match.index > lastIndex) {
            parts.push(line.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index}>{match[1]}</strong>);
        lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex));
    }

    return parts.length > 0 ? parts : [line];
}
interface Message {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    created_at?: string;
}

const initialMessage: Message = {
    id: 'system-1',
    role: 'assistant',
    content: 'Olá! 👋 Sou o Co-Mentor Digital PhD4Moz. Estou aqui para ajudá-la com a sua investigação, escrita académica, e tudo o que precisar no seu percurso de doutoramento. Em que posso ajudar hoje?',
};

const quickActions = [
    '✍️ Ajudar com a escrita da tese',
    '📋 Decompor uma tarefa',
    '📅 Preparar reunião com orientador',
    '🧠 Dicas de gestão de tempo',
    '📚 Ajudar com revisão da literatura',
];

export default function MentorPage() {
    const [messages, setMessages] = useState<Message[]>([initialMessage]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [conversationId, setConversationId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    // Initialize conversation
    useEffect(() => {
        const initChat = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Find existing conversation
            const { data: existingConvs } = await supabase
                .from('conversations')
                .select('id')
                .eq('student_id', user.id)
                .eq('is_active', true)
                .order('created_at', { ascending: false })
                .limit(1);

            let activeId = existingConvs?.[0]?.id;

            if (!activeId) {
                // Create new conversation
                const { data: newConv } = await supabase
                    .from('conversations')
                    .insert({ student_id: user.id, title: 'Chat com Mentor IA' })
                    .select('id')
                    .single();

                if (newConv) {
                    activeId = newConv.id;
                }
            }

            if (activeId) {
                setConversationId(activeId);

                // Load past messages
                const { data: pastMsgs } = await supabase
                    .from('messages')
                    .select('id, role, content, created_at')
                    .eq('conversation_id', activeId)
                    .order('created_at', { ascending: true });

                if (pastMsgs && pastMsgs.length > 0) {
                    // Type assertion to match Message interface
                    setMessages(pastMsgs as Message[]);
                }
            }

            setLoading(false);
        };

        initChat();
    }, []);

    const sendMessage = async (text: string) => {
        if (!text.trim() || !conversationId) return;

        const formatTime = () => new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });

        const tempId = `temp-${Date.now()}`;
        const userMsg: Message = {
            id: tempId,
            role: 'user',
            content: text.trim(),
            created_at: new Date().toISOString()
        };

        const updatedMessages = [...messages, userMsg];
        setMessages(updatedMessages);
        setInput('');
        setIsTyping(true);

        try {
            const res = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    conversationId,
                    content: text.trim()
                }),
            });

            if (!res.ok) throw new Error('API request failed');

            const data = await res.json();
            const responseText = data.message || 'Desculpe, não consegui processar. Tente novamente.';

            const aiMsg: Message = {
                id: `ai-${Date.now()}`,
                role: 'assistant',
                content: responseText,
                created_at: new Date().toISOString()
            };

            setIsTyping(false);
            setMessages(prev => [...prev, aiMsg]);
        } catch {
            setIsTyping(false);
            const errorMsg: Message = {
                id: `error-${Date.now()}`,
                role: 'assistant',
                content: '⚠️ Não foi possível ligar ao servidor. Verifique a sua conexão e tente novamente.',
                created_at: new Date().toISOString()
            };
            setMessages(prev => [...prev, errorMsg]);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage(input);
        }
    };

    const formatMessageTime = (isoString?: string) => {
        if (!isoString) return new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
        return new Date(isoString).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className="avatar" style={{ background: 'var(--gradient-primary)' }}>🤖</div>
                    <div>
                        <h1 style={{ fontSize: '20px' }}>Co-Mentor Digital</h1>
                        <p className="subtitle" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--emerald-500)', display: 'inline-block' }}></span>
                            Online · Histórico Guardado
                        </p>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <span className="badge badge-primary">+5 XP por interação</span>
                </div>
            </div>

            <div style={{ display: 'flex', height: 'calc(100vh - 120px)' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div className="chat-messages" style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
                        {messages.map((msg) => (
                            <div key={msg.id} className={`chat-message ${msg.role === 'user' ? 'user' : 'ai'}`} style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                                {msg.role !== 'user' && (
                                    <div className="avatar avatar-sm" style={{ background: 'var(--gradient-primary)' }}>🤖</div>
                                )}
                                <div style={{ maxWidth: '75%' }}>
                                    <div className="message-bubble" style={{
                                        padding: '12px 16px',
                                        borderRadius: '16px',
                                        background: msg.role === 'user' ? 'var(--gradient-primary)' : 'var(--glass-bg)',
                                        border: msg.role === 'user' ? 'none' : '1px solid var(--border-color)',
                                        color: msg.role === 'user' ? 'white' : 'inherit',
                                        borderTopRightRadius: msg.role === 'user' ? '4px' : '16px',
                                        borderTopLeftRadius: msg.role !== 'user' ? '4px' : '16px'
                                    }}>
                                        {msg.content.split('\n').map((line, i) => (
                                            <span key={i}>
                                                {renderSafeLine(line)}
                                                {i < msg.content.split('\n').length - 1 && <br />}
                                            </span>
                                        ))}
                                    </div>
                                    <div style={{
                                        fontSize: '11px',
                                        color: 'var(--text-muted)',
                                        marginTop: '4px',
                                        padding: '0 4px',
                                        textAlign: msg.role === 'user' ? 'right' : 'left'
                                    }}>
                                        {formatMessageTime(msg.created_at)}
                                    </div>
                                </div>
                                {msg.role === 'user' && (
                                    <div className="avatar avatar-sm">ME</div>
                                )}
                            </div>
                        ))}

                        {isTyping && (
                            <div className="chat-message ai" style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                                <div className="avatar avatar-sm" style={{ background: 'var(--gradient-primary)' }}>🤖</div>
                                <div className="message-bubble" style={{
                                    padding: '16px 20px',
                                    borderRadius: '16px',
                                    borderTopLeftRadius: '4px',
                                    background: 'var(--glass-bg)',
                                    border: '1px solid var(--border-color)',
                                    display: 'flex',
                                    gap: '4px'
                                }}>
                                    <span style={{ animation: 'notifPulse 1s infinite', animationDelay: '0s' }}>●</span>
                                    <span style={{ animation: 'notifPulse 1s infinite', animationDelay: '0.2s' }}>●</span>
                                    <span style={{ animation: 'notifPulse 1s infinite', animationDelay: '0.4s' }}>●</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Actions */}
                    <div style={{ padding: '12px 20px', display: 'flex', gap: '8px', flexWrap: 'wrap', borderTop: '1px solid var(--border-color)' }}>
                        {quickActions.map((action, i) => (
                            <button
                                key={i}
                                className="btn btn-ghost btn-sm"
                                style={{ fontSize: '12px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-color)' }}
                                onClick={() => sendMessage(action)}
                            >
                                {action}
                            </button>
                        ))}
                    </div>

                    {/* Input Area */}
                    <div className="chat-input-area" style={{ padding: '16px 20px', display: 'flex', gap: '12px', alignItems: 'flex-end', background: 'var(--bg-card)' }}>
                        <textarea
                            className="input-field"
                            placeholder="Escreva a sua mensagem ao Co-Mentor..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            rows={1}
                            style={{ flex: 1, minHeight: '44px', maxHeight: '120px', resize: 'none', padding: '12px' }}
                        />
                        <button
                            className="btn btn-primary"
                            onClick={() => sendMessage(input)}
                            disabled={!input.trim() || isTyping || !conversationId}
                            style={{ height: '44px', padding: '0 24px' }}
                        >
                            Enviar 📩
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
