'use client';
import './globals.css';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

function Navbar() {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(u => setUser(u));
  }, [pathname]);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setOpen(false);
    router.push('/login');
  }

  const navLinks = [
    { href: '/', label: '投票主页' },
    { href: '/submit', label: '我要参选' },
  ];

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(253,246,240,0.95)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(194,24,91,0.12)',
      boxShadow: '0 2px 16px rgba(194,24,91,0.08)',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', height: 60, gap: 24 }}>
        {/* Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <span style={{ fontSize: 22 }}>🌸</span>
          <span style={{
            fontFamily: "'Noto Serif SC', serif", fontWeight: 700,
            background: 'linear-gradient(135deg, #c2185b, #e91e8c)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            fontSize: 18, whiteSpace: 'nowrap',
          }}>校花评选</span>
        </Link>

        {/* Desktop nav links */}
        <div style={{ display: 'flex', gap: 4, flex: 1 }} className="desktop-nav">
          {navLinks.map(l => (
            <Link key={l.href} href={l.href} style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 14,
              color: pathname === l.href ? '#c2185b' : '#5a3040',
              background: pathname === l.href ? '#fce4ec' : 'transparent',
              fontWeight: pathname === l.href ? 600 : 400,
              transition: 'all 0.2s',
            }}>{l.label}</Link>
          ))}
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
          {user ? (
            <div ref={dropdownRef} style={{ position: 'relative' }}>
              {/* Avatar button */}
              <button onClick={() => setOpen(!open)} style={{
                width: 38, height: 38, borderRadius: '50%',
                background: 'linear-gradient(135deg, #c2185b, #e91e8c)',
                color: '#fff', fontWeight: 700, fontSize: 16,
                border: '2px solid rgba(194,24,91,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s',
                boxShadow: open ? '0 0 0 3px rgba(194,24,91,0.2)' : 'none',
              }}>
                {user.username.charAt(0).toUpperCase()}
              </button>

              {/* Dropdown */}
              {open && (
                <div style={{
                  position: 'absolute', right: 0, top: 48,
                  background: '#fff', borderRadius: 16,
                  boxShadow: '0 8px 40px rgba(194,24,91,0.18)',
                  border: '1px solid rgba(194,24,91,0.12)',
                  minWidth: 200, overflow: 'hidden',
                  animation: 'dropIn 0.18s ease',
                }}>
                  {/* User info */}
                  <div style={{
                    padding: '14px 18px', borderBottom: '1px solid #fce4ec',
                    background: 'linear-gradient(135deg, #fce4ec, #fdf6f0)',
                  }}>
                    <div style={{ fontWeight: 600, color: '#c2185b', fontSize: 15 }}>@{user.username}</div>
                    <div style={{ fontSize: 12, color: '#9e9e9e', marginTop: 2 }}>
                      {user.role === 'admin' ? '👑 管理员' : '普通用户'}
                    </div>
                  </div>

                  {/* Menu items */}
                  {[
                    { href: '/settings', icon: '⚙️', label: '个人设置' },
                    { href: '/submit', icon: '📸', label: '参选申请' },
                  ].map(item => (
                    <Link key={item.href} href={item.href} onClick={() => setOpen(false)} style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '11px 18px', color: '#3d1c2a', fontSize: 14,
                      transition: 'background 0.15s',
                    }} onMouseEnter={e => e.currentTarget.style.background='#fce4ec'}
                       onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                      <span>{item.icon}</span>{item.label}
                    </Link>
                  ))}

                  {/* Hidden admin link - only visible to admin */}
                  {user.role === 'admin' && (
                    <Link href="/admin" onClick={() => setOpen(false)} style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '11px 18px', color: '#c2185b', fontSize: 14,
                      borderTop: '1px solid #fce4ec',
                      fontWeight: 600,
                      transition: 'background 0.15s',
                    }} onMouseEnter={e => e.currentTarget.style.background='#fce4ec'}
                       onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                      <span>🛡️</span>管理后台
                    </Link>
                  )}

                  <button onClick={logout} style={{
                    display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                    padding: '11px 18px', color: '#e53935', fontSize: 14,
                    background: 'transparent', borderTop: '1px solid #fce4ec',
                    transition: 'background 0.15s',
                  }} onMouseEnter={e => e.currentTarget.style.background='#fce4ec'}
                     onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                    <span>🚪</span>退出登录
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link href="/login" style={{
                padding: '7px 16px', borderRadius: 20, fontSize: 14,
                border: '1.5px solid #c2185b', color: '#c2185b', fontWeight: 500,
              }}>登录</Link>
              <Link href="/register" style={{
                padding: '7px 16px', borderRadius: 20, fontSize: 14,
                background: 'linear-gradient(135deg, #c2185b, #e91e8c)',
                color: '#fff', fontWeight: 500,
              }}>注册</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="mobile-menu-btn" style={{
            display: 'none', background: 'none', border: 'none',
            fontSize: 22, color: '#c2185b', padding: 4,
          }}>☰</button>
        </div>
      </div>

      {/* Mobile nav */}
      {menuOpen && (
        <div className="mobile-nav" style={{
          background: '#fff', borderTop: '1px solid #fce4ec',
          padding: '12px 20px 16px',
        }}>
          {navLinks.map(l => (
            <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} style={{
              display: 'block', padding: '10px 0', color: '#3d1c2a',
              fontSize: 15, borderBottom: '1px solid #fce4ec',
            }}>{l.label}</Link>
          ))}
        </div>
      )}

      <style>{`
        @keyframes dropIn {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (max-width: 640px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>校花评选 | 最美校园</title>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600;700&family=Noto+Sans+SC:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Navbar />
        <main>{children}</main>
        <footer style={{
          textAlign: 'center', padding: '32px 20px',
          color: '#bdbdbd', fontSize: 13,
          borderTop: '1px solid #f0e0e6', marginTop: 60,
          background: '#fdf6f0',
        }}>
          <div>🌸 校花评选平台 · 让青春更耀眼</div>
          <div style={{ marginTop: 6 }}>© 2024 版权所有 · 参选须本人同意</div>
        </footer>
      </body>
    </html>
  );
}
