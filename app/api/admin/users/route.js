import { sql } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: '无权限' }, { status: 403 });

  const users = await sql`
    SELECT id, username, email, role, ip, device_info, created_at
    FROM users ORDER BY created_at DESC
  `;
  return NextResponse.json(users.rows);
}
