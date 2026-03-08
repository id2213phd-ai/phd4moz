'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function ConfiguracoesPage() {
    const [profile, setProfile] = useState({
        full_name: '',
        email: '',
        phone: '',
        area: '',
        institution: '',
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        const loadProfile = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data } = await supabase
                .from('profiles')
                .select('full_name, email, phone, area, institution')
                .eq('id', user.id)
                .single();

            if (data) {
                setProfile({
                    full_name: data.full_name || '',
                    email: data.email || '',
                    phone: data.phone || '',
                    area: data.area || '',
                    institution: data.institution || 'INS Moçambique',
                });
            }
            setLoading(false);
        };

        loadProfile();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ type: '', text: '' });

        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { error } = await supabase
                .from('profiles')
                .update({
                    full_name: profile.full_name,
                    phone: profile.phone,
                    area: profile.area,
                    institution: profile.institution,
                })
                .eq('id', user.id);

            if (error) throw error;
            setMessage({ type: 'success', text: 'Perfil atualizado com sucesso! ✨' });
        } catch (error: any) {
            setMessage({ type: 'error', text: 'Erro ao guardar: ' + error.message });
        } finally {
            setSaving(false);
        }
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
                    <h1>⚙️ Configurações</h1>
                    <p className="subtitle">Gerencie o seu perfil e as conexões do Co-Mentor.</p>
                </div>
            </div>

            <div className="page-body">
                <div style={{ maxWidth: '600px' }}>
                    <form onSubmit={handleSave} className="glass-card animate-in" style={{ padding: '32px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div className="input-group">
                                <label className="input-label">Nome Completo</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={profile.full_name}
                                    onChange={e => setProfile({ ...profile, full_name: e.target.value })}
                                />
                            </div>

                            <div className="input-group">
                                <label className="input-label">Email (Não editável)</label>
                                <input
                                    type="email"
                                    className="input-field"
                                    value={profile.email}
                                    disabled
                                    style={{ opacity: 0.6, cursor: 'not-allowed' }}
                                />
                            </div>

                            <div className="input-group">
                                <label className="input-label">Área de Investigação 🧠</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    placeholder="Ex: Epidemiologia, Saúde Materna, Malária..."
                                    value={profile.area}
                                    onChange={e => setProfile({ ...profile, area: e.target.value })}
                                />
                                <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Utilizada pela IA para personalizar as respostas.</p>
                            </div>

                            <div className="input-group">
                                <label className="input-label">Telefone (WhatsApp) 📱</label>
                                <input
                                    type="tel"
                                    className="input-field"
                                    placeholder="+258XXXXXXXXX"
                                    value={profile.phone}
                                    onChange={e => setProfile({ ...profile, phone: e.target.value })}
                                />
                                <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Necessário para interagir com o Mentor via WhatsApp.</p>
                            </div>

                            <div className="input-group">
                                <label className="input-label">Instituição</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={profile.institution}
                                    onChange={e => setProfile({ ...profile, institution: e.target.value })}
                                />
                            </div>

                            {message.text && (
                                <div className={`badge ${message.type === 'success' ? 'badge-success' : 'badge-danger'}`} style={{ padding: '8px 12px', justifyContent: 'center' }}>
                                    {message.text}
                                </div>
                            )}

                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                {saving ? <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }}></span> : '💾 Guardar Alterações'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
