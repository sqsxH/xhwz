'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

function CandidateCard({ c, user, voted, onVote }) {
  const [loading, setLoading] = useState(false);
  const hasVoted = voted.includes(c.id);

  async function handleVote() {
    if (!user) { window.location.href = '/login'; return; }
    if (hasVoted || loading) return;
    setLoading(true);
    const res = await fetch(`/api/candidates/${c.id}/vote`, { method: 'POST' });
    const data = await res.json();
    if (data.success) onVote(c.id);
    else alert(data.error);
    setLoading(false);
  }

  return (
    <div style={{
      background: '#fff', borderRadius: 20, overflow: 'hidden',
      boxShadow: '0 4px 24px rgba(194,24,91,0.10)',
      transition: 'transform 0.25s, box-shadow 0.25s',
      border: '1px solid rgba(194,24,91,0.08)',
    }}
    onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 12px 40px rgba(194,24,91,0.18)'; }}
    onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='0 4px 24px rgba(194,24,91,0.10)'; }}>
      {/* Photo */}
      <div style={{ position: 'relative', paddingTop: '120%', background: '#fce4ec', overflow: 'hidden' }}>
        {c.photo_data ? (
          <img src={c.photo_data} alt={c.name} style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%',
            objectFit: 'cover',
          }} />
        ) : (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: 60,
          }}>🌸</div>
        )}
        {/* Vote count badge */}
        <div style={{
          position: 'absolute', top: 12, right: 12,
          background: 'rgba(194,24,91,0.9)', color: '#fff',
          borderRadius: 20, padding: '4px 10px', fontSize: 12, fontWeight: 600,
          backdropFilter: 'blur(4px)',
        }}>❤️ {c.vote_count}</div>
      </div>

      <div style={{ padding: '16px 18px 18px' }}>
        <div style={{ fontFamily: "'Noto Serif SC', serif", fontWeight: 700, fontSize: 18, color: '#1a0a0f', marginBottom: 6 }}>
          {c.name}
        </div>
        {c.description && (
          <div style={{
            fontSize: 13, color: '#9e9e9e', lineHeight: 1.6,
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
            marginBottom: 14,
          }}>{c.description}</div>
        )}

        <button onClick={handleVote} disabled={hasVoted || loading} style={{
          width: '100%', padding: '10px 0', borderRadius: 12, fontSize: 15, fontWeight: 600,
          background: hasVoted
            ? 'linear-gradient(135deg, #f06292, #e91e8c)'
            : 'linear-gradient(135deg, #c2185b, #e91e8c)',
          color: '#fff',
          opacity: loading ? 0.7 : 1,
          cursor: hasVoted ? 'default' : 'pointer',
          transition: 'all 0.2s',
          boxShadow: hasVoted ? 'none' : '0 4px 14px rgba(194,24,91,0.3)',
        }}>
          {loading ? '投票中…' : hasVoted ? '✓ 已投票' : '💗 为TA投票'}
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const [candidates, setCandidates] = useState([]);
  const [user, setUser] = useState(null);
  const [voted, setVoted] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/candidates').then(r => r.json()),
      fetch('/api/auth/me').then(r => r.json()),
    ]).then(([cands, u]) => {
      setCandidates(Array.isArray(cands) ? cands : []);
      setUser(u);
      setLoading(false);
    });
  }, []);

  function onVote(id) {
    setVoted(v => [...v, id]);
    setCandidates(cs => cs.map(c => c.id === id ? { ...c, vote_count: c.vote_count + 1 } : c));
  }

  return (
    <div style={{ minHeight: '80vh' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #c2185b 0%, #e91e8c 50%, #ad1457 100%)',
        padding: '56px 20px 48px', textAlign: 'center', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.08,
          backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }} />
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: 42, marginBottom: 12 }}>🌸</div>
          <h1 style={{
            fontFamily: "'Noto Serif SC', serif", fontWeight: 700,
            fontSize: 'clamp(24px, 6vw, 42px)', color: '#fff',
            textShadow: '0 2px 20px rgba(0,0,0,0.2)', marginBottom: 12,
          }}>校花评选大赛</h1>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 'clamp(13px, 3vw, 16px)', marginBottom: 28 }}>
            为你心目中最闪耀的她投上一票 ✨
          </p>
          {!user && (
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/login" style={{
                padding: '11px 28px', borderRadius: 24,
                background: 'rgba(255,255,255,0.2)', color: '#fff',
                border: '2px solid rgba(255,255,255,0.6)', fontWeight: 600, fontSize: 15,
                backdropFilter: 'blur(4px)',
              }}>登录参与</Link>
              <Link href="/register" style={{
                padding: '11px 28px', borderRadius: 24,
                background: '#fff', color: '#c2185b', fontWeight: 600, fontSize: 15,
              }}>立即注册</Link>
            </div>
          )}
        </div>
      </div>

      <div className="container" style={{ paddingTop: 40, paddingBottom: 40 }}>
        {/* Stats bar */}
        <div style={{
          display: 'flex', gap: 16, marginBottom: 36, flexWrap: 'wrap',
          background: '#fff', borderRadius: 16, padding: '20px 28px',
          boxShadow: '0 4px 20px rgba(194,24,91,0.08)',
          border: '1px solid rgba(194,24,91,0.08)',
        }}>
          {[
            { label: '候选人数', value: candidates.length, icon: '👑' },
            { label: '总票数', value: candidates.reduce((s, c) => s + c.vote_count, 0), icon: '❤️' },
            { label: '参与投票', value: user ? '已登录' : '未登录', icon: '🌸' },
          ].map(s => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 120 }}>
              <span style={{ fontSize: 24 }}>{s.icon}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 20, color: '#c2185b' }}>{s.value}</div>
                <div style={{ fontSize: 12, color: '#9e9e9e' }}>{s.label}</div>
              </div>
            </div>
          ))}
          <div style={{ marginLeft: 'auto', alignSelf: 'center' }}>
            <Link href="/submit" style={{
              padding: '9px 22px', borderRadius: 20,
              background: 'linear-gradient(135deg, #c2185b, #e91e8c)',
              color: '#fff', fontSize: 14, fontWeight: 600,
            }}>✨ 我要参选</Link>
          </div>
        </div>

        {/* Candidates grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#c2185b', fontSize: 18 }}>
            加载中 🌸…
          </div>
        ) : candidates.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 80 }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>🌸</div>
            <div style={{ color: '#9e9e9e', fontSize: 16, marginBottom: 20 }}>还没有候选人，成为第一个参选吧！</div>
            <Link href="/submit" style={{
              padding: '12px 32px', borderRadius: 24,
              background: 'linear-gradient(135deg, #c2185b, #e91e8c)',
              color: '#fff', fontWeight: 600, fontSize: 15,
            }}>申请参选</Link>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: 20,
          }}>
            {candidates.map(c => (
              <CandidateCard key={c.id} c={c} user={user} voted={voted} onVote={onVote} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
