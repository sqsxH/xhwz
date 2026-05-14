'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SettingsPage() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('profile');
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(u => {
      if (!u) router.push('/login');
      else setUser(u);
    });
  }, []);

  if (!user) return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ color: '#c2185b', fontSize: 18 }}>加载中 🌸…</div>
    </div>
  );

  const tabs = [
    { key: 'profile', label: '账号信息', icon: '👤' },
    { key: 'security', label: '安全设置', icon: '🔒' },
    ...(user.role === 'admin' ? [{ key: 'admin', label: '管理后台', icon: '🛡️' }] : []),
  ];

  return (
    <div style={{ minHeight: '80vh', padding: '40px 20px', background: 'linear-gradient(160deg, #fce4ec, #fdf6f0)' }}>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        <h1 style={{ fontFamily: "'Noto Serif SC',serif", fontSize: 26, color: '#c2185b', marginBottom: 28, textAlign: 'center' }}>
          ⚙️ 个人设置
        </h1>

        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          {/* Sidebar tabs */}
          <div style={{ background: '#fff', borderRadius: 20, padding: 12, boxShadow: '0 4px 20px rgba(194,24,91,0.10)', minWidth: 160, height: 'fit-content' }}>
            {tabs.map(t => (
              <button key={t.key} onClick={() => {
                if (t.key === 'admin') { router.push('/admin'); return; }
                setTab(t.key);
              }} style={{
                display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                padding: '11px 14px', borderRadius: 12, fontSize: 14,
                background: tab === t.key ? '#fce4ec' : 'transparent',
                color: tab === t.key ? '#c2185b' : '#5a3040',
                fontWeight: tab === t.key ? 600 : 400, border: 'none',
                cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left',
                marginBottom: t.key === 'security' && user.role === 'admin' ? 4 : 0,
                ...(t.key === 'admin' ? {
                  borderTop: '1px solid #fce4ec', marginTop: 8, paddingTop: 12,
                  color: '#c2185b', fontWeight: 600,
                } : {}),
              }}>
                <span>{t.icon}</span>{t.label}
              </button>
            ))}
          </div>

          {/* Content panel */}
          <div style={{ flex: 1, minWidth: 260, background: '#fff', borderRadius: 20, padding: '28px 24px', boxShadow: '0 4px 20px rgba(194,24,91,0.10)' }}>
            {tab === 'profile' && (
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1a0a0f', marginBottom: 24 }}>账号信息</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {[
                    { label: '用户名', value: user.username, icon: '👤' },
                    { label: '账号角色', value: user.role === 'admin' ? '👑 管理员' : '普通用户', icon: '🎖️' },
                    { label: '账号ID', value: `#${user.id}`, icon: '🔑' },
                  ].map(item => (
                    <div key={item.label} style={{
                      display: 'flex', alignItems: 'center', gap: 14,
                      padding: '14px 16px', background: '#fdf6f0', borderRadius: 12,
                      border: '1px solid #fce4ec',
                    }}>
                      <span style={{ fontSize: 20 }}>{item.icon}</span>
                      <div>
                        <div style={{ fontSize: 12, color: '#9e9e9e' }}>{item.label}</div>
                        <div style={{ fontSize: 15, fontWeight: 600, color: '#1a0a0f', marginTop: 2 }}>{item.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 24, padding: '14px 16px', background: '#fce4ec', borderRadius: 12, fontSize: 13, color: '#5a3040', lineHeight: 1.6 }}>
                  🌸 如需修改用户名或密码，请联系管理员
                </div>
              </div>
            )}

            {tab === 'security' && (
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1a0a0f', marginBottom: 24 }}>安全设置</h2>
                <div style={{ padding: '20px', background: '#fdf6f0', borderRadius: 12, border: '1px solid #fce4ec', textAlign: 'center' }}>
                  <div style={{ fontSize: 36, marginBottom: 10 }}>🔒</div>
                  <div style={{ color: '#9e9e9e', fontSize: 14 }}>密码修改功能即将开放</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
