'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SetupPage() {
  const [form, setForm] = useState({ username: '', password: '', setupKey: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const router = useRouter();

  async function submit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    const res = await fetch('/api/admin/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (data.error) { setError(data.error); return; }
    setDone(true);
    setTimeout(() => router.push('/admin'), 1500);
  }

  if (done) return (
    <div style={{ minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:56, marginBottom:16 }}>✅</div>
        <h2 style={{ color:'#c2185b', fontSize:24, fontFamily:"'Noto Serif SC',serif" }}>管理员账号创建成功！</h2>
        <p style={{ color:'#9e9e9e', marginTop:8 }}>正在跳转到管理后台…</p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center', padding:20, background:'linear-gradient(160deg,#1a0a0f,#3d1c2a)' }}>
      <div style={{ background:'#fff', borderRadius:24, padding:'40px 36px', maxWidth:420, width:'100%', boxShadow:'0 20px 60px rgba(0,0,0,0.4)' }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ fontSize:44, marginBottom:10 }}>🛡️</div>
          <h1 style={{ fontFamily:"'Noto Serif SC',serif", fontSize:24, color:'#c2185b' }}>初始化管理员</h1>
          <p style={{ color:'#9e9e9e', fontSize:13, marginTop:6 }}>仅首次部署时使用，之后此入口自动失效</p>
        </div>
        <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {[
            { key:'username', label:'管理员用户名', type:'text', icon:'👤', placeholder:'admin' },
            { key:'password', label:'管理员密码', type:'password', icon:'🔒', placeholder:'至少6位' },
            { key:'setupKey', label:'初始化密钥', type:'password', icon:'🗝️', placeholder:'在 Vercel 环境变量 ADMIN_SETUP_KEY 中设置' },
          ].map(f => (
            <div key={f.key}>
              <label style={{ fontSize:13, fontWeight:600, color:'#5a3040', marginBottom:6, display:'block' }}>{f.label}</label>
              <div style={{ position:'relative' }}>
                <span style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', fontSize:16 }}>{f.icon}</span>
                <input type={f.type} placeholder={f.placeholder} required value={form[f.key]}
                  onChange={e => setForm(x => ({ ...x, [f.key]: e.target.value }))}
                  style={{ width:'100%', padding:'12px 14px 12px 40px', border:'1.5px solid #f8bbd0', borderRadius:12, fontSize:14, background:'#fdf6f0' }}
                  onFocus={e => e.target.style.borderColor='#c2185b'}
                  onBlur={e => e.target.style.borderColor='#f8bbd0'} />
              </div>
            </div>
          ))}
          {error && <div style={{ background:'#fce4ec', color:'#c2185b', borderRadius:10, padding:'10px 14px', fontSize:14 }}>⚠️ {error}</div>}
          <button type="submit" disabled={loading} style={{
            padding:'13px', borderRadius:14, fontWeight:700, fontSize:15,
            background:'linear-gradient(135deg,#c2185b,#e91e8c)', color:'#fff',
            border:'none', cursor:'pointer', marginTop:4,
            boxShadow:'0 4px 20px rgba(194,24,91,0.3)',
          }}>{loading ? '创建中…' : '🛡️ 创建管理员账号'}</button>
        </form>
      </div>
    </div>
  );
}
