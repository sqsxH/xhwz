import { sql } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: '无权限' }, { status: 403 });

  const rows = await sql`
    SELECT id, name, description, photo_data, submitter_username, status,
           consent_confirmed, submission_ip, submission_device, vote_count,
           admin_note, created_at, reviewed_at
    FROM candidates ORDER BY created_at DESC
  `;
  return NextResponse.json(rows.rows);
}
