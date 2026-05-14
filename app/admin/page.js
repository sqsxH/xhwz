'use client';
import { useState, useEffect } from 'react';

export default function AdminDashboard() {
  const [candidates, setCandidates] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/candidates').then(r => r.json()),
      fetch('/api/admin/users').then(r => r.json()),
    ]).then(([c, u]) => {
      setCandidates(Array.isArray(c) ? c : []);
      setUsers(Array.isArray(u) ? u : []);
      setLoading(false);
    });
  }, []);

  const stats = {
    totalUsers: users.length,
    totalCandidates: candidates.length,
    pending: candidates.filter(c => c.status === 'pending').length,
    approved: candidates.filter(c => c.status === 'approved').length,
    rejected: candidates.filter(c => c.status === 'rejected').length,
    totalVotes: candidates.reduce((s, c) => s + (c.vote_count || 0), 0),
  };

  const top3 = [...candidates].filter(c => c.status === 'approved').sort((a, b) => b.vote_count - a.vote_count).slice(0, 3);

  if (loading) return <div style={{ color: '#c2185b', fontSize: 18, paddingTop: 40 }}>加载中…</div>;

  return (
    <div>
      <h1 style={{ fontFamily: "'Noto Serif SC',serif", fontSize: 26, color: '#1a0a0f', marginBottom: 8 }}>数据总览</h1>
      <p style={{ color: '#9e9e9e', fontSize: 14, marginBottom: 32 }}>实时掌握评选动态</p>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16, marginBottom: 36 }}>
        {[
          { label: '注册用户', value: stats.totalUsers, icon: '👥', color: '#3f51b5' },
          { label: '总票数', value: stats.totalVotes, icon: '❤️', color: '#c2185b' },
          { label: '待审核', value: stats.pending, icon: '⏳', color: '#ff9800' },
          { label: '已通过', value: stats.approved, icon: '✅', color: '#4caf50' },
          { label: '已拒绝', value: stats.rejected, icon: '❌', color: '#9e9e9e' },
          { label: '参选总数', value: stats.totalCandidates, icon: '🌸', color: '#e91e8c' },
        ].map(s => (
          <div key={s.label} style={{
            background: '#fff', borderRadius: 16, padding: '20px 20px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f5e0e8',
          }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: '#9e9e9e', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Pending review alert */}
      {stats.pending > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, #fff3e0, #ffe0b2)',
          border: '1px solid #ffb74d', borderRadius: 16,
          padding: '16px 20px', marginBottom: 28,
          display: 'flex', alignItems: 'center', gap: 14,
        }}>
          <span style={{ fontSize: 24 }}>⚠️</span>
          <div>
            <div style={{ fontWeight: 700, color: '#e65100' }}>有 {stats.pending} 条参选申请待审核</div>
            <a href="/admin/candidates" style={{ color: '#ff9800', fontSize: 14 }}>立即审核 →</a>
          </div>
        </div>
      )}

      {/* Top 3 */}
      {top3.length > 0 && (
        <div style={{ background: '#fff', borderRadius: 20, padding: '24px 28px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, color: '#1a0a0f' }}>🏆 当前排行榜</h2>
          {top3.map((c, i) => (
            <div key={c.id} style={{
              display: 'flex', alignItems: 'center', gap: 16,
              padding: '12px 0', borderBottom: i < top3.length - 1 ? '1px solid #fce4ec' : 'none',
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                background: ['#ffd700','#c0c0c0','#cd7f32'][i],
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, color: '#fff', fontSize: 14,
              }}>#{i + 1}</div>
              {c.photo_data && (
                <img src={c.photo_data} alt={c.name} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', border: '2px solid #fce4ec' }} />
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{c.name}</div>
                <div style={{ fontSize: 12, color: '#9e9e9e' }}>提交者: @{c.submitter_username}</div>
              </div>
              <div style={{ fontWeight: 800, color: '#c2185b', fontSize: 18 }}>❤️ {c.vote_count}</div>
            </div>
          ))}
        </div>
      )}

      {/* Recent users */}
      <div style={{ background: '#fff', borderRadius: 20, padding: '24px 28px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', marginTop: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, color: '#1a0a0f' }}>🆕 最新注册用户</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #fce4ec' }}>
                {['用户名','IP地址','设备','注册时间'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: '#9e9e9e', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.slice(0, 8).map(u => {
                const dev = (() => { try { return JSON.parse(u.device_info); } catch { return {}; } })();
                return (
                  <tr key={u.id} style={{ borderBottom: '1px solid #fdf6f0' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600 }}>@{u.username}</td>
                    <td style={{ padding: '10px 12px', color: '#5a3040', fontFamily: 'monospace', fontSize: 13 }}>{u.ip || '—'}</td>
                    <td style={{ padding: '10px 12px', color: '#9e9e9e' }}>{dev.device || '—'}</td>
                    <td style={{ padding: '10px 12px', color: '#9e9e9e', whiteSpace: 'nowrap', fontSize: 12 }}>
                      {u.created_at ? new Date(u.created_at).toLocaleString('zh-CN') : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
