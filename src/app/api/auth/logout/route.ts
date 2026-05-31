import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const SESSION_TOKEN = 'admin-session';

export async function POST(req: Request) {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_TOKEN);

  return NextResponse.json({ success: true });
}
