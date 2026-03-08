'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface UserProfile {
    id: string;
    full_name: string;
    role: string;
    area: string | null;
    level: number;
    total_xp: number;
    streak_days: number;
    avatar_url: string | null;
}

const navItems = [
    { href: '/dashboard', icon: '📊', label: 'Visão Geral' },
    { href: '/dashboard/tarefas', icon: '✅', label: 'Tarefas' },
    { href: '/dashboard/progresso', icon: '🏆', label: 'Progresso' },
    { href: '/dashboard/bem-estar', icon: '💚', label: 'Bem-Estar' },
    { href: '/dashboard/mentor', icon: '🤖', label: 'Mentor IA' },
    { href: '/dashboard/reunioes', icon: '📅', label: 'Reuniões' },
    { href: '/dashboard/configuracoes', icon: '⚙️', label: 'Configurações' },
];

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadProfile = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                router.push('/');
                return;
            }

            const { data } = await supabase
                .from('profiles')
                .select('id, full_name, role, area, level, total_xp, streak_days, avatar_url')
                .eq('id', user.id)
                .single();

            if (data) {
                setProfile(data);
            }
            setLoading(false);
        };

        loadProfile();
    }, [router]);

    const handleLogout = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push('/');
        router.refresh();
    };

    // Get initials from name
    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    const displayName = profile?.full_name || 'Utilizador';
    const displayRole = profile?.role === 'student'
        ? `Doutoranda · ${profile?.area || 'Saúde Pública'}`
        : profile?.role === 'mentor'
            ? 'Mentor / Supervisor'
            : 'Administrador';

    return (
        <>
            <button
                className="mobile-menu-btn"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Menu"
            >
                ☰
            </button>

            <div
                className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
                onClick={() => setSidebarOpen(false)}
            />

            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-brand">
                    <div className="sidebar-brand-icon">🎓</div>
                    <div>
                        <h2>PhD4Moz</h2>
                        <p>Co-Mentor Digital</p>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="sidebar-section-title">Menu Principal</div>
                    {navItems.map((item) => {
                        const isActive = pathname === item.href ||
                            (item.href !== '/dashboard' && pathname.startsWith(item.href));
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`sidebar-link ${isActive ? 'active' : ''}`}
                                onClick={() => setSidebarOpen(false)}
                            >
                                <span className="link-icon">{item.icon}</span>
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}

                    <div className="sidebar-section-title" style={{ marginTop: '16px' }}>Módulos do Curso</div>
                    <Link href="/dashboard" className="sidebar-link" onClick={() => setSidebarOpen(false)}>
                        <span className="link-icon">📚</span>
                        <span>Escrita Científica</span>
                    </Link>
                    <Link href="/dashboard" className="sidebar-link" onClick={() => setSidebarOpen(false)}>
                        <span className="link-icon">🔍</span>
                        <span>Revisão da Literatura</span>
                    </Link>
                    <Link href="/dashboard" className="sidebar-link" onClick={() => setSidebarOpen(false)}>
                        <span className="link-icon">📢</span>
                        <span>Comunicação Multimodal</span>
                    </Link>
                </nav>

                <div className="sidebar-user">
                    <div className="avatar">
                        {loading ? '...' : getInitials(displayName)}
                    </div>
                    <div className="sidebar-user-info">
                        <div className="name">{loading ? 'A carregar...' : displayName}</div>
                        <div className="role">{loading ? '' : displayRole}</div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="btn btn-ghost btn-sm"
                        title="Sair"
                        style={{ marginLeft: 'auto', fontSize: '16px', padding: '4px 8px' }}
                    >
                        🚪
                    </button>
                </div>
            </aside>

            <main className="main-content">
                {children}
            </main>
        </>
    );
}
