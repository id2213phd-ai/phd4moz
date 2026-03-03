'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
    id: number;
    role: 'user' | 'ai';
    text: string;
    time: string;
}

const initialMessages: Message[] = [
    {
        id: 1,
        role: 'ai',
        text: 'Olá, Maria! 👋 Sou o Co-Mentor Digital PhD4Moz. Estou aqui para ajudá-la com a sua investigação, escrita académica, e tudo o que precisar no seu percurso de doutoramento. Em que posso ajudar hoje?',
        time: '14:30',
    },
];

const quickActions = [
    '✍️ Ajudar com a escrita da tese',
    '📋 Decompor uma tarefa',
    '📅 Preparar reunião com orientador',
    '🧠 Dicas de gestão de tempo',
    '📚 Ajudar com revisão da literatura',
];

export default function MentorPage() {
    const [messages, setMessages] = useState<Message[]>(initialMessages);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async (text: string) => {
        if (!text.trim()) return;

        const userMsg: Message = {
            id: messages.length + 1,
            role: 'user',
            text: text.trim(),
            time: new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
        };

        const updatedMessages = [...messages, userMsg];
        setMessages(updatedMessages);
        setInput('');
        setIsTyping(true);

        try {
            // Call the real AI API
            const apiMessages = updatedMessages
                .filter(m => m.id > 0)
                .map(m => ({
                    role: m.role === 'ai' ? 'assistant' as const : 'user' as const,
                    content: m.text,
                }));

            const res = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: apiMessages,
                    studentContext: 'Estudante: Maria Amade. Área: Saúde Pública. Nível 4 (2450 XP). Bem-estar: 8.2/10. Clã: Malária.',
                }),
            });

            const data = await res.json();
            const response = data.message || 'Desculpe, não consegui processar. Tente novamente.';

            const aiMsg: Message = {
                id: updatedMessages.length + 1,
                role: 'ai',
                text: response,
                time: new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
            };

            setIsTyping(false);
            setMessages(prev => [...prev, aiMsg]);
        } catch {
            setIsTyping(false);
            const errorMsg: Message = {
                id: updatedMessages.length + 1,
                role: 'ai',
                text: '⚠️ Não foi possível ligar ao servidor. Verifique a sua conexão e tente novamente.',
                time: new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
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

    return (
        <>
            <div className="page-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className="avatar" style={{ background: 'var(--gradient-primary)' }}>🤖</div>
                    <div>
                        <h1 style={{ fontSize: '20px' }}>Co-Mentor Digital</h1>
                        <p className="subtitle" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--emerald-500)', display: 'inline-block' }}></span>
                            Online · Pronto para ajudar
                        </p>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <span className="badge badge-primary">+5 XP por interação</span>
                </div>
            </div>

            <div style={{ display: 'flex', height: 'calc(100vh - 89px)' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {/* Messages */}
                    <div className="chat-messages">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`chat-message ${msg.role === 'user' ? 'user' : 'ai'}`}>
                                {msg.role === 'ai' && (
                                    <div className="avatar avatar-sm" style={{ background: 'var(--gradient-primary)' }}>🤖</div>
                                )}
                                <div>
                                    <div className="message-bubble">
                                        {msg.text.split('\n').map((line, i) => (
                                            <span key={i}>
                                                {line.startsWith('•') || line.startsWith('**') ? (
                                                    <span dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                                                ) : (
                                                    <span dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                                                )}
                                                {i < msg.text.split('\n').length - 1 && <br />}
                                            </span>
                                        ))}
                                    </div>
                                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', padding: '0 4px' }}>
                                        {msg.time}
                                    </div>
                                </div>
                                {msg.role === 'user' && (
                                    <div className="avatar avatar-sm">MA</div>
                                )}
                            </div>
                        ))}

                        {isTyping && (
                            <div className="chat-message ai">
                                <div className="avatar avatar-sm" style={{ background: 'var(--gradient-primary)' }}>🤖</div>
                                <div className="message-bubble" style={{ display: 'flex', gap: '4px', padding: '16px 20px' }}>
                                    <span style={{ animation: 'notifPulse 1s infinite', animationDelay: '0s' }}>●</span>
                                    <span style={{ animation: 'notifPulse 1s infinite', animationDelay: '0.2s' }}>●</span>
                                    <span style={{ animation: 'notifPulse 1s infinite', animationDelay: '0.4s' }}>●</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Actions */}
                    <div style={{ padding: '8px 20px', display: 'flex', gap: '8px', flexWrap: 'wrap', borderTop: '1px solid var(--border-color)' }}>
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
                    <div className="chat-input-area">
                        <textarea
                            className="input-field"
                            placeholder="Escreva a sua mensagem ao Co-Mentor..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            rows={1}
                            style={{ minHeight: '44px', maxHeight: '120px', resize: 'none' }}
                        />
                        <button
                            className="btn btn-primary"
                            onClick={() => sendMessage(input)}
                            disabled={!input.trim() || isTyping}
                        >
                            Enviar 📩
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
