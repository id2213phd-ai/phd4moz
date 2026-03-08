'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LandingPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
    });

    if (resetError) {
      setError(resetError.message);
    } else {
      setSuccess('Email de recuperação enviado! Verifique a sua caixa de entrada.');
      setIsForgotPassword(false);
      setIsLogin(true);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const supabase = createClient();

    if (isLogin) {
      // --- LOGIN ---
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message === 'Invalid login credentials'
          ? 'Email ou password incorretos. Tente novamente.'
          : signInError.message);
        setLoading(false);
        return;
      }

      // Fetch profile to route correctly
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();

        if (profile?.role === 'admin' || profile?.role === 'mentor') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      }
      router.refresh();
    } else {
      // --- REGISTER ---
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            role: role,
          },
        },
      });

      if (signUpError) {
        if (signUpError.message.includes('already registered')) {
          setError('Este email já está registado. Tente fazer login.');
        } else {
          setError(signUpError.message);
        }
        setLoading(false);
        return;
      }

      setSuccess('Conta criada com sucesso! Verifique o seu email para confirmar, ou faça login diretamente.');
      setIsLogin(true);
      setLoading(false);
    }
  };

  return (
    <div className="landing-container">
      <div className="landing-hero animate-in">
        <div className="landing-logo">🎓</div>
        <h1>PhD4Moz</h1>
        <p>
          Co-Mentor Digital — O seu companheiro de IA para o sucesso no doutoramento.
          Mentoria personalizada, gamificação e suporte ao bem-estar.
        </p>

        {error && (
          <div className="glass-card" style={{
            padding: '12px 16px',
            background: 'rgba(244, 63, 94, 0.1)',
            borderColor: 'rgba(244, 63, 94, 0.3)',
            color: 'var(--rose-400)',
            fontSize: '13px',
            marginBottom: '8px',
            textAlign: 'center',
          }}>
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div className="glass-card" style={{
            padding: '12px 16px',
            background: 'rgba(16, 185, 129, 0.1)',
            borderColor: 'rgba(16, 185, 129, 0.3)',
            color: 'var(--emerald-400)',
            fontSize: '13px',
            marginBottom: '8px',
            textAlign: 'center',
          }}>
            ✅ {success}
          </div>
        )}

        <form className="landing-form" onSubmit={isForgotPassword ? handleForgotPassword : handleSubmit}>
          {isForgotPassword ? (
            <>
              <div className="input-group">
                <label className="input-label">Email de Recuperação</label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="seu.email@exemplo.mz"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginTop: '8px' }}
                disabled={loading}
              >
                {loading ? <span className="spinner"></span> : 'Enviar Link de Recuperação'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%', marginTop: '12px' }}
                onClick={() => setIsForgotPassword(false)}
              >
                Voltar ao Login
              </button>
            </>
          ) : (
            <>
              {!isLogin && (
                <div className="input-group">
                  <label className="input-label">Nome Completo</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Ex: Maria da Silva"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={!isLogin}
                  />
                </div>
              )}

              <div className="input-group">
                <label className="input-label">Email</label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="seu.email@exemplo.mz"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label">Password</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
                {isLogin && (
                  <div style={{ textAlign: 'right', marginTop: '4px' }}>
                    <button
                      type="button"
                      onClick={() => setIsForgotPassword(true)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--primary-400)',
                        fontSize: '11px',
                        cursor: 'pointer',
                        padding: 0
                      }}
                    >
                      Esqueceu a password?
                    </button>
                  </div>
                )}
              </div>

              {!isLogin && (
                <div className="input-group">
                  <label className="input-label">Perfil</label>
                  <select
                    className="input-field"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="student">Estudante de Doutoramento</option>
                    <option value="mentor">Mentor / Supervisor</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginTop: '8px' }}
                disabled={loading}
              >
                {loading ? (
                  <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }}></span>
                ) : isLogin ? (
                  'Entrar'
                ) : (
                  'Criar Conta'
                )}
              </button>

              <div className="landing-divider">ou</div>

              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%' }}
                onClick={() => {
                  setIsLogin(!isLogin);
                  setLoading(false);
                  setError('');
                  setSuccess('');
                }}
              >
                {isLogin ? 'Criar nova conta' : 'Já tenho conta — Entrar'}
              </button>
            </>
          )}
        </form>

        <p style={{ marginTop: '24px', fontSize: '12px', color: 'var(--text-muted)' }}>
          🇲🇿 Plataforma do Projeto PhD4Moz · Alinhado com ORPHEUS
        </p>
      </div>
    </div>
  );
}
