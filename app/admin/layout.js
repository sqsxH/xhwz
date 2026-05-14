'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const navItems = [
  { href: '/admin', label: '数据总览', icon: '📊' },
  { href: '/admin/candidates', label: '候选人审核', icon: '📋' },
  { href: '/admin/users', label: '用户管理', icon: '👥' },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8f0f4' }}>
      {/* Sidebar */}
      <aside style={{
        width: 220, background: 'linear-gradient(180deg, #1a0a0f 0%, #3d1c2a 100%)',
        padding: '28px 0', flexShrink: 0, position: 'sticky', top: 0, height: '100vh',
        overflowY: 'auto',
      }}>
        <div style={{ padding: '0 20px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: 20, marginBottom: 4 }}>🛡️</div>
          <div style={{ color: '#f48fb1', fontFamily: "'Noto Serif SC',serif", fontWeight: 700, fontSize: 16 }}>管理后台</div>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 2 }}>校花评选系统</div>
        </div>
        <nav style={{ padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map(item => (
            <Link key={item.href} href={item.href} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '11px 14px', borderRadius: 12, fontSize: 14,
              background: pathname === item.href ? 'rgba(194,24,91,0.3)' : 'transparent',
              color: pathname === item.href ? '#f48fb1' : 'rgba(255,255,255,0.7)',
              fontWeight: pathname === item.href ? 600 : 400,
              transition: 'all 0.15s', borderLeft: pathname === item.href ? '3px solid #e91e8c' : '3px solid transparent',
            }}>
              <span>{item.icon}</span>{item.label}
            </Link>
          ))}
        </nav>
        <div style={{ padding: '16px 12px', marginTop: 'auto' }}>
          <Link href="/" style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 14px', borderRadius: 12, fontSize: 13,
            color: 'rgba(255,255,255,0.5)', transition: 'color 0.15s',
          }}>← 返回前台</Link>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, padding: '32px', overflowX: 'auto', minWidth: 0 }}>
        {children}
      </main>

      <style>{`
        @media (max-width: 768px) {
          aside { width: 60px !important; }
          aside span:last-child { display: none; }
          aside .label { display: none; }
        }
      `}</style>
    </div>
  );
}
