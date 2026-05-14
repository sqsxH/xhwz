'use client';
import { useState, useEffect } from 'react';

const STATUS_MAP = {
  pending: { label: '待审核', color: '#ff9800', bg: '#fff3e0' },
  approved: { label: '已通过', color: '#4caf50', bg: '#e8f5e9' },
  rejected: { label: '已拒绝', color: '#9e9e9e', bg: '#f5f5f5' },
};

export default function AdminCandidates() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [acting, setActing] = useState(false);

  useEffect(() => {
    fetch('/api/admin/candidates').then(r => r.json()).then(d => {
      setList(Array.isArray(d) ? d : []);
      setLoading(false);
    });
  }, []);

  async function review(id, status) {
    setActing(true);
    await fetch(`/api/admin/candidates/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, adminNote: note }),
    });
    setList(l => l.map(c => c.id === id ? { ...c, status, admin_note: note } : c));
    setSelected(null);
    setNote('');
    setActing(false);
  }

  const filtered = filter === 'all' ? list : list.filter(c => c.status === filter);

  return (
    <div>
      <h1 style={{ fontFamily: "'Noto Serif SC',serif", fontSize: 26, color: '#1a0a0f', marginBottom: 8 }}>候选人审核</h1>
      <p style={{ color: '#9e9e9e', fontSize: 14, marginBottom: 28 }}>审核参选申请，通过后将出现在投票页面</p>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {[['all','全部'], ['pending','待审核'], ['approved','已通过'], ['rejected','已拒绝']].map(([k,l]) => (
          <button key={k} onClick={() => setFilter(k)} style={{
            padding: '7px 18px', borderRadius: 20, fontSize: 14, border: 'none', cursor: 'pointer',
            background: filter === k ? 'linear-gradient(135deg,#c2185b,#e91e8c)' : '#fff',
            color: filter === k ? '#fff' : '#5a3040',
            fontWeight: filter === k ? 600 : 400,
            boxShadow: filter === k ? '0 4px 14px rgba(194,24,91,0.25)' : '0 2px 8px rgba(0,0,0,0.06)',
          }}>{l} ({k === 'all' ? list.length : list.filter(c => c.status === k).length})</button>
        ))}
      </div>

      {loading ? <div style={{ color: '#c2185b' }}>加载中…</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {filtered.map(c => {
            const st = STATUS_MAP[c.status] || STATUS_MAP.pending;
            const dev = (() => { try { return JSON.parse(c.submission_device); } catch { return {}; } })();
            return (
              <div key={c.id} style={{
                background: '#fff', borderRadius: 20, overflow: 'hidden',
                boxShadow: '0 4px 20px rgba(0,0,0,0.07)', border: '1px solid #f5e0e8',
              }}>
                {/* Photo */}
                <div style={{ position: 'relative', height: 200, background: '#fce4ec', overflow: 'hidden' }}>
                  {c.photo_data ? (
                    <img src={c.photo_data} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: 48 }}>🌸</div>
                  )}
                  <div style={{
                    position: 'absolute', top: 10, right: 10,
                    background: st.bg, color: st.color, borderRadius: 12,
                    padding: '4px 10px', fontSize: 12, fontWeight: 600, border: `1px solid ${st.color}30`,
                  }}>{st.label}</div>
                </div>

                <div style={{ padding: '16px 18px' }}>
                  <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>{c.name}</div>
                  {c.description && <div style={{ fontSize: 13, color: '#9e9e9e', marginBottom: 10, lineHeight: 1.5 }}>{c.description}</div>}

                  {/* Meta info */}
                  <div style={{ fontSize: 12, color: '#bdbdbd', display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 14 }}>
                    <span>👤 提交者: @{c.submitter_username}</span>
                    <span>🌐 IP: {c.submission_ip || '未知'}</span>
                    <span>📱 设备: {dev.device || '未知'} · {dev.browser || ''}</span>
                    <span>🕐 {c.created_at ? new Date(c.created_at).toLocaleString('zh-CN') : '—'}</span>
                    <span>✅ 同意声明: {c.consent_confirmed ? '是' : '否'}</span>
                    {c.admin_note && <span style={{ color: '#ff9800' }}>📝 备注: {c.admin_note}</span>}
                  </div>

                  {/* Actions */}
                  {selected === c.id ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <textarea value={note} onChange={e => setNote(e.target.value)}
                        placeholder="审核备注（选填）" rows={2}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #f8bbd0', borderRadius: 10, fontSize: 13, resize: 'none' }} />
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => review(c.id, 'approved')} disabled={acting} style={{
                          flex: 1, padding: '9px', borderRadius: 10, border: 'none', cursor: 'pointer',
                          background: '#4caf50', color: '#fff', fontWeight: 600, fontSize: 13,
                        }}>✅ 通过</button>
                        <button onClick={() => review(c.id, 'rejected')} disabled={acting} style={{
                          flex: 1, padding: '9px', borderRadius: 10, border: 'none', cursor: 'pointer',
                          background: '#ef5350', color: '#fff', fontWeight: 600, fontSize: 13,
                        }}>❌ 拒绝</button>
                        <button onClick={() => setSelected(null)} style={{
                          padding: '9px 12px', borderRadius: 10, border: '1px solid #ddd', cursor: 'pointer',
                          background: '#fff', color: '#9e9e9e', fontSize: 13,
                        }}>取消</button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => { setSelected(c.id); setNote(''); }} style={{
                      width: '100%', padding: '10px', borderRadius: 12, border: 'none', cursor: 'pointer',
                      background: c.status === 'pending' ? 'linear-gradient(135deg,#c2185b,#e91e8c)' : '#f5f5f5',
                      color: c.status === 'pending' ? '#fff' : '#9e9e9e', fontWeight: 600, fontSize: 14,
                    }}>
                      {c.status === 'pending' ? '📋 立即审核' : '✏️ 修改状态'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 60, color: '#9e9e9e' }}>
              暂无{filter !== 'all' ? STATUS_MAP[filter]?.label : ''}记录
            </div>
          )}
        </div>
      )}
    </div>
  );
}
