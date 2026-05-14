import { sql, initDB } from '@/lib/db';
import { signToken } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// One-time admin setup endpoint - disabled after first admin exists
export async function POST(req) {
  try {
    await initDB();
    const { username, password, setupKey } = await req.json();

    // Must match env var ADMIN_SETUP_KEY
    const key = process.env.ADMIN_SETUP_KEY;
    if (!key || setupKey !== key) {
      return NextResponse.json({ error: '密钥错误' }, { status: 403 });
    }

    // Check if admin already exists
    const existing = await sql`SELECT id FROM users WHERE role = 'admin' LIMIT 1`;
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: '管理员已存在，请直接登录' }, { status: 409 });
    }

    const hash = await bcrypt.hash(password, 10);
    const result = await sql`
      INSERT INTO users (username, password_hash, role, ip, created_at)
      VALUES (${username}, ${hash}, 'admin', 'setup', NOW())
      RETURNING id, username, role
    `;

    const user = result.rows[0];
    const token = signToken({ id: user.id, username: user.username, role: user.role });
    const cookieStore = await cookies();
    cookieStore.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 3600,
      path: '/',
    });

    return NextResponse.json({ success: true, message: '管理员账号创建成功' });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '服务器错误: ' + e.message }, { status: 500 });
  }
}
