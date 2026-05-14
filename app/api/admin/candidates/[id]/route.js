import { sql } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function PATCH(req, { params }) {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: '无权限' }, { status: 403 });

  const { id } = await params;
  const { status, adminNote } = await req.json();

  if (!['approved', 'rejected', 'pending'].includes(status)) {
    return NextResponse.json({ error: '无效状态' }, { status: 400 });
  }

  await sql`
    UPDATE candidates SET status = ${status}, admin_note = ${adminNote || null}, reviewed_at = NOW()
    WHERE id = ${id}
  `;
  return NextResponse.json({ success: true });
}
