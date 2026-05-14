import { sql, initDB } from '@/lib/db';
import { getSession, getClientInfo } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET() {
  await initDB();
  const rows = await sql`
    SELECT id, name, description, photo_data, vote_count, created_at
    FROM candidates WHERE status = 'approved'
    ORDER BY vote_count DESC, created_at DESC
  `;
  return NextResponse.json(rows.rows);
}

export async function POST(req) {
  await initDB();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  const { name, description, photoData, consentConfirmed } = await req.json();
  if (!name || !photoData) return NextResponse.json({ error: '姓名和照片必填' }, { status: 400 });
  if (!consentConfirmed) return NextResponse.json({ error: '请确认同意参赛声明' }, { status: 400 });

  const { ip, device, browser, ua } = getClientInfo(req);
  const deviceInfo = JSON.stringify({ device, browser, ua });

  // Check if this user already submitted
  const existing = await sql`SELECT id FROM candidates WHERE submitted_by = ${session.id} AND status != 'rejected'`;
  if (existing.rows.length > 0) return NextResponse.json({ error: '您已提交过参选申请' }, { status: 409 });

  await sql`
    INSERT INTO candidates (name, description, photo_data, submitted_by, submitter_username, consent_confirmed, submission_ip, submission_device, created_at)
    VALUES (${name}, ${description || ''}, ${photoData}, ${session.id}, ${session.username}, true, ${ip}, ${deviceInfo}, NOW())
  `;
  return NextResponse.json({ success: true });
}
