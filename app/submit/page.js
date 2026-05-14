'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SubmitPage() {
  const [form, setForm] = useState({ name: '', description: '', consent: false });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [user, setUser] = useState(null);
  const fileRef = useRef();
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(u => {
      if (!u) router.push('/login');
      else setUser(u);
    });
  }, []);

  function handlePhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError('图片不能超过5MB'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      // Compress to max 800px
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const max = 800;
        let w = img.width, h = img.height;
        if (w > max || h > max) {
          if (w > h) { h = h * max / w; w = max; }
          else { w = w * max / h; h = max; }
        }
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        const data = canvas.toDataURL('image/jpeg', 0.82);
        setPhoto(data);
        setPreview(data);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  async function submit(e) {
    e.preventDefault();
    if (!photo) { setError('请上传照片'); return; }
    if (!form.consent) { setError('请阅读并同意参赛声明'); return; }
    setError(''); setLoading(true);
    const res = await fetch('/api/candidates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.name, description: form.description, photoData: photo, consentConfirmed: true }),
    });
    const data = await res.json();
    setLoading(false);
    if (data.error) { setError(data.error); return; }
    setSuccess(true);
  }

  if (success) return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ textAlign: 'center', maxWidth: 400 }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>🎉</div>
        <h2 style={{ fontFamily: "'Noto Serif SC',serif", fontSize: 26, color: '#c2185b', marginBottom: 12 }}>申请已提交！</h2>
        <p style={{ color: '#9e9e9e', lineHeight: 1.7, marginBottom: 28 }}>
          您的参选申请已收到，管理员审核通过后将出现在投票页面。请耐心等待～
        </p>
        <button onClick={() => router.push('/')} style={{
          padding: '12px 32px', borderRadius: 24,
          background: 'linear-gradient(135deg, #c2185b, #e91e8c)',
          color: '#fff', fontWeight: 600, fontSize: 15,
        }}>返回首页</button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '80vh', padding: '40px 20px', background: 'linear-gradient(160deg, #fce4ec, #fdf6f0)' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontFamily: "'Noto Serif SC',serif", fontSize: 28, color: '#c2185b', marginBottom: 8 }}>
            ✨ 申请参选
          </h1>
          <p style={{ color: '#9e9e9e', fontSize: 14 }}>提交您的参选资料，等待管理员审核</p>
        </div>

        <div style={{ background: '#fff', borderRadius: 24, padding: 'clamp(24px,5vw,40px)', boxShadow: '0 8px 40px rgba(194,24,91,0.12)' }}>
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Photo upload */}
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#5a3040', marginBottom: 8, display: 'block' }}>
                📸 个人照片 <span style={{ color: '#c2185b' }}>*</span>
              </label>
              <div onClick={() => fileRef.current.click()} style={{
                border: '2px dashed', borderColor: preview ? '#c2185b' : '#f8bbd0',
                borderRadius: 16, padding: 20, textAlign: 'center', cursor: 'pointer',
                background: preview ? '#fdf6f0' : '#fafafa',
                transition: 'all 0.2s', minHeight: 140,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {preview ? (
                  <img src={preview} alt="preview" style={{ maxHeight: 200, maxWidth: '100%', borderRadius: 10, objectFit: 'cover' }} />
                ) : (
                  <div>
                    <div style={{ fontSize: 36, marginBottom: 8 }}>📷</div>
                    <div style={{ color: '#9e9e9e', fontSize: 14 }}>点击上传照片（≤5MB）</div>
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />
              {preview && (
                <button type="button" onClick={() => { setPhoto(null); setPreview(''); }} style={{
                  marginTop: 8, fontSize: 12, color: '#9e9e9e', background: 'none', border: 'none',
                }}>重新选择</button>
              )}
            </div>

            {/* Name */}
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#5a3040', marginBottom: 6, display: 'block' }}>
                姓名 / 昵称 <span style={{ color: '#c2185b' }}>*</span>
              </label>
              <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="您的姓名或昵称" maxLength={20}
                style={{
                  width: '100%', padding: '12px 16px', border: '1.5px solid #f8bbd0',
                  borderRadius: 12, fontSize: 15, background: '#fdf6f0',
                }}
                onFocus={e => e.target.style.borderColor='#c2185b'}
                onBlur={e => e.target.style.borderColor='#f8bbd0'}
              />
            </div>

            {/* Description */}
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#5a3040', marginBottom: 6, display: 'block' }}>
                个人介绍（选填）
              </label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="简单介绍一下自己，让大家更了解你～" maxLength={200} rows={4}
                style={{
                  width: '100%', padding: '12px 16px', border: '1.5px solid #f8bbd0',
                  borderRadius: 12, fontSize: 14, background: '#fdf6f0', resize: 'vertical',
                }}
                onFocus={e => e.target.style.borderColor='#c2185b'}
                onBlur={e => e.target.style.borderColor='#f8bbd0'}
              />
            </div>

            {/* Consent */}
            <label style={{
              display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer',
              background: '#fce4ec', borderRadius: 14, padding: '14px 16px',
              border: `1.5px solid ${form.consent ? '#c2185b' : '#f8bbd0'}`,
            }}>
              <input type="checkbox" checked={form.consent} onChange={e => setForm(f => ({ ...f, consent: e.target.checked }))}
                style={{ marginTop: 2, accentColor: '#c2185b', width: 16, height: 16, flexShrink: 0 }} />
              <span style={{ fontSize: 13, color: '#5a3040', lineHeight: 1.6 }}>
                我本人自愿参加本次评选活动，照片为本人照片，同意平台展示和投票，并了解评选规则。
              </span>
            </label>

            {error && (
              <div style={{ background: '#fce4ec', color: '#c2185b', borderRadius: 10, padding: '10px 14px', fontSize: 14 }}>
                ⚠️ {error}
              </div>
            )}

            <button type="submit" disabled={loading} style={{
              padding: '14px', borderRadius: 14, fontSize: 16, fontWeight: 700,
              background: 'linear-gradient(135deg, #c2185b, #e91e8c)', color: '#fff',
              boxShadow: '0 4px 20px rgba(194,24,91,0.3)',
              opacity: loading ? 0.7 : 1,
            }}>
              {loading ? '提交中…' : '🌸 提交参选申请'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
