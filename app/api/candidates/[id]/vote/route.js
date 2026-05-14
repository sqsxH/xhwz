import { sql } from '@/lib/db';
import { getSession, getClientInfo } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function POST(req, { params }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: '请先登录后投票' }, { status: 401 });

  const { id } = await params;
  const { ip, device, browser, ua } = getClientInfo(req);

  // Check candidate exists and approved
  const cand = await sql`SELECT id FROM candidates WHERE id = ${id} AND status = 'approved'`;
  if (!cand.rows.length) return NextResponse.json({ error: '候选人不存在' }, { status: 404 });

  // Prevent self-voting
  const self = await sql`SELECT id FROM candidates WHERE id = ${id} AND submitted_by = ${session.id}`;
  if (self.rows.length) return NextResponse.json({ error: '不能给自己投票' }, { status: 403 });

  try {
    await sql`INSERT INTO votes (candidate_id, user_id, vote_ip, vote_device, created_at)
      VALUES (${id}, ${session.id}, ${ip}, ${JSON.stringify({ device, browser, ua })}, NOW())`;
    await sql`UPDATE candidates SET vote_count = vote_count + 1 WHERE id = ${id}`;
    return NextResponse.json({ success: true });
  } catch (e) {
    if (e.message?.includes('unique')) return NextResponse.json({ error: '您已经投过票了' }, { status: 409 });
    return NextResponse.json({ error: '投票失败' }, { status: 500 });
  }
}
