'use client';
import { useState, useEffect } from 'react';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/admin/users').then(r => r.json()).then(d => {
      setUsers(Array.isArray(d) ? d : []);
      setLoading(false);
    });
  }, []);

  const filtered = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    (u.ip || '').includes(search) ||
    (u.email || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 style={{ fontFamily: "'Noto Serif SC',serif", fontSize: 26, color: '#1a0a0f', marginBottom: 8 }}>用户管理</h1>
      <p style={{ color: '#9e9e9e', fontSize: 14, marginBottom: 28 }}>查看所有注册用户及其详细信息</p>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        {[
          { label: '总用户数', value: users.length, icon: '👥', color: '#3f51b5' },
          { label: '管理员', value: users.filter(u => u.role === 'admin').length, icon: '👑', color: '#c2185b' },
          { label: '今日注册', value: users.filter(u => {
            const d = new Date(u.created_at);
            const now = new Date();
            return d.toDateString() === now.toDateString();
          }).length, icon: '🆕', color: '#4caf50' },
        ].map(s => (
          <div key={s.label} style={{
            background: '#fff', borderRadius: 16, padding: '18px 22px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: 14,
          }}>
            <span style={{ fontSize: 28 }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: '#9e9e9e' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ marginBottom: 20, position: 'relative', maxWidth: 360 }}>
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>🔍</span>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="搜索用户名 / IP / 邮箱…"
          style={{
            width: '100%', padding: '11px 16px 11px 40px',
            border: '1.5px solid #f8bbd0', borderRadius: 12, fontSize: 14,
            background: '#fff', color: '#1a0a0f',
          }}
          onFocus={e => e.target.style.borderColor='#c2185b'}
          onBlur={e => e.target.style.borderColor='#f8bbd0'}
        />
      </div>

      {/* Table */}
      {loading ? <div style={{ color: '#c2185b' }}>加载中…</div> : (
        <div style={{ background: '#fff', borderRadius: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg,#fce4ec,#fdf6f0)', borderBottom: '2px solid #f8bbd0' }}>
                  {['ID','用户名','邮箱','角色','IP地址','设备','浏览器','注册时间'].map(h => (
                    <th key={h} style={{ padding: '14px 16px', textAlign: 'left', color: '#5a3040', fontWeight: 700, whiteSpace: 'nowrap', fontSize: 13 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => {
                  const dev = (() => { try { return JSON.parse(u.device_info); } catch { return {}; } })();
                  return (
                    <tr key={u.id} style={{ borderBottom: '1px solid #fdf6f0', background: i % 2 === 0 ? '#fff' : '#fdf6f0' }}
                      onMouseEnter={e => e.currentTarget.style.background='#fce4ec'}
                      onMouseLeave={e => e.currentTarget.style.background=i % 2 === 0 ? '#fff' : '#fdf6f0'}>
                      <td style={{ padding: '12px 16px', color: '#bdbdbd', fontFamily: 'monospace' }}>#{u.id}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 32, height: 32, borderRadius: '50%',
                            background: 'linear-gradient(135deg,#c2185b,#e91e8c)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#fff', fontWeight: 700, fontSize: 14, flexShrink: 0,
                          }}>{u.username.charAt(0).toUpperCase()}</div>
                          <span style={{ fontWeight: 600 }}>@{u.username}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', color: '#9e9e9e' }}>{u.email || '—'}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{
                          padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                          background: u.role === 'admin' ? '#fce4ec' : '#f5f5f5',
                          color: u.role === 'admin' ? '#c2185b' : '#9e9e9e',
                        }}>{u.role === 'admin' ? '👑 管理员' : '普通用户'}</span>
                      </td>
                      <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: 13, color: '#5a3040' }}>{u.ip || '未知'}</td>
                      <td style={{ padding: '12px 16px', color: '#9e9e9e' }}>{dev.device || '—'}</td>
                      <td style={{ padding: '12px 16px', color: '#9e9e9e' }}>{dev.browser || '—'}</td>
                      <td style={{ padding: '12px 16px', color: '#9e9e9e', whiteSpace: 'nowrap', fontSize: 12 }}>
                        {u.created_at ? new Date(u.created_at).toLocaleString('zh-CN') : '—'}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={8} style={{ padding: 48, textAlign: 'center', color: '#bdbdbd' }}>没有找到匹配的用户</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '12px 20px', borderTop: '1px solid #fdf6f0', color: '#bdbdbd', fontSize: 13 }}>
            共 {filtered.length} 条记录
          </div>
        </div>
      )}
    </div>
  );
}
