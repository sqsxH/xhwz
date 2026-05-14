'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

function AuthForm({ mode }) {
  const [form, setForm] = useState({ username: '', password: '', email: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const isLogin = mode === 'login';

  async function submit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    const res = await fetch(`/api/auth/${isLogin ? 'login' : 'register'}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (data.error) { setError(data.error); return; }
    router.push('/');
    router.refresh();
  }

  return (
    <div style={{
      minHeight: '90vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '20px',
      background: 'linear-gradient(160deg, #fce4ec 0%, #fdf6f0 60%, #fff 100%)',
    }}>
      <div style={{
        background: '#fff', borderRadius: 24, padding: 'clamp(28px, 5vw, 48px)',
        boxShadow: '0 8px 48px rgba(194,24,91,0.14)',
        border: '1px solid rgba(194,24,91,0.1)',
        width: '100%', maxWidth: 420,
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>🌸</div>
          <h1 style={{
            fontFamily: "'Noto Serif SC', serif", fontWeight: 700, fontSize: 26,
            background: 'linear-gradient(135deg, #c2185b, #e91e8c)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>{isLogin ? '欢迎回来' : '加入评选'}</h1>
          <p style={{ color: '#9e9e9e', fontSize: 14, marginTop: 6 }}>
            {isLogin ? '登录账号，参与投票' : '注册账号，开始参与'}
          </p>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { key: 'username', label: '用户名', type: 'text', placeholder: '2-20个字符', icon: '👤' },
            ...(!isLogin ? [{ key: 'email', label: '邮箱（选填）', type: 'email', placeholder: 'your@email.com', icon: '📧' }] : []),
            { key: 'password', label: '密码', type: 'password', placeholder: '至少6位', icon: '🔒' },
          ].map(field => (
            <div key={field.key}>
              <label style={{ fontSize: 13, color: '#5a3040', fontWeight: 500, marginBottom: 6, display: 'block' }}>
                {field.label}
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>{field.icon}</span>
                <input
                  type={field.type} placeholder={field.placeholder}
                  value={form[field.key]} onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                  required={field.key !== 'email'}
                  style={{
                    width: '100%', padding: '12px 14px 12px 40px',
                    border: '1.5px solid #f8bbd0', borderRadius: 12, fontSize: 15,
                    background: '#fdf6f0', color: '#1a0a0f',
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                  }}
                  onFocus={e => { e.target.style.borderColor='#c2185b'; e.target.style.boxShadow='0 0 0 3px rgba(194,24,91,0.12)'; }}
                  onBlur={e => { e.target.style.borderColor='#f8bbd0'; e.target.style.boxShadow='none'; }}
                />
              </div>
            </div>
          ))}

          {error && (
            <div style={{
              background: '#fce4ec', color: '#c2185b', borderRadius: 10,
              padding: '10px 14px', fontSize: 14, border: '1px solid #f8bbd0',
            }}>⚠️ {error}</div>
          )}

          <button type="submit" disabled={loading} style={{
            padding: '14px', borderRadius: 14, fontSize: 16, fontWeight: 700,
            background: loading ? '#f8bbd0' : 'linear-gradient(135deg, #c2185b, #e91e8c)',
            color: '#fff', marginTop: 4,
            boxShadow: loading ? 'none' : '0 4px 20px rgba(194,24,91,0.3)',
            transition: 'all 0.2s',
          }}>
            {loading ? '处理中…' : isLogin ? '🌸 登录' : '✨ 注册'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: '#9e9e9e' }}>
          {isLogin ? '没有账号？' : '已有账号？'}
          <Link href={isLogin ? '/register' : '/login'} style={{ color: '#c2185b', fontWeight: 600, marginLeft: 4 }}>
            {isLogin ? '立即注册' : '去登录'}
          </Link>
        </div>
      </div>
    </div>
  );
}

export { AuthForm };
