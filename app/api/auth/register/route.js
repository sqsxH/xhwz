import { sql, initDB } from '@/lib/db';
import { signToken, getClientInfo } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    await initDB();
    const { username, password, email } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ error: '用户名和密码不能为空' }, { status: 400 });
    }
    if (username.length < 2 || username.length > 20) {
      return NextResponse.json({ error: '用户名长度2-20位' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: '密码至少6位' }, { status: 400 });
    }

    const { ip, device, browser, ua } = getClientInfo(req);
    const deviceInfo = JSON.stringify({ device, browser, ua });

    const existing = await sql`SELECT id FROM users WHERE username = ${username}`;
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: '用户名已被占用' }, { status: 409 });
    }

    const hash = await bcrypt.hash(password, 10);
    const result = await sql`
      INSERT INTO users (username, password_hash, email, ip, device_info, created_at)
      VALUES (${username}, ${hash}, ${email || null}, ${ip}, ${deviceInfo}, NOW())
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

    return NextResponse.json({ success: true, user: { id: user.id, username: user.username, role: user.role } });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
