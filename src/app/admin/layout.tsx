'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';

const navItems = [
    { href: '/admin', icon: '📊', label: 'Painel Geral' },
    { href: '/admin/estudantes', icon: '👩‍🎓', label: 'Estudantes' },
    { href: '/admin/alertas', icon: '🚨', label: 'Alertas', badge: 3 },
    { href: '/admin/relatorios', icon: '📈', label: 'Relatórios' },
];

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);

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

            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} style={{ borderColor: 'rgba(244, 63, 94, 0.15)' }}>
                <div className="sidebar-brand">
                    <div className="sidebar-brand-icon" style={{ background: 'linear-gradient(135deg, #f43f5e, #fb7185)' }}>🏛️</div>
                    <div>
                        <h2 style={{ background: 'linear-gradient(135deg, #f43f5e, #fb7185)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>PhD4Moz Admin</h2>
                        <p>Painel de Mentores</p>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="sidebar-section-title">Gestão</div>
                    {navItems.map((item) => {
                        const isActive = pathname === item.href ||
                            (item.href !== '/admin' && pathname.startsWith(item.href));
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`sidebar-link ${isActive ? 'active' : ''}`}
                                onClick={() => setSidebarOpen(false)}
                            >
                                <span className="link-icon">{item.icon}</span>
                                <span>{item.label}</span>
                                {item.badge && <span className="link-badge" style={{ background: 'var(--rose-600)' }}>{item.badge}</span>}
                            </Link>
                        );
                    })}

                    <div className="sidebar-section-title" style={{ marginTop: '16px' }}>Sistema</div>
                    <Link href="/admin" className="sidebar-link" onClick={() => setSidebarOpen(false)}>
                        <span className="link-icon">⚙️</span>
                        <span>Configurações</span>
                    </Link>
                    <Link href="/admin" className="sidebar-link" onClick={() => setSidebarOpen(false)}>
                        <span className="link-icon">📧</span>
                        <span>Canais (WhatsApp/Email)</span>
                    </Link>
                    <Link href="/" className="sidebar-link" onClick={() => setSidebarOpen(false)}>
                        <span className="link-icon">🚪</span>
                        <span>Sair</span>
                    </Link>
                </nav>

                <div className="sidebar-user">
                    <div className="avatar" style={{ background: 'linear-gradient(135deg, #f43f5e, #fb7185)' }}>JN</div>
                    <div className="sidebar-user-info">
                        <div className="name">Prof. João Nhachengo</div>
                        <div className="role">Mentor · Administrador</div>
                    </div>
                </div>
            </aside>

            <main className="main-content">
                {children}
            </main>
        </>
    );
}
