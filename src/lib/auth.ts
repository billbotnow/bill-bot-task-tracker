import { cookies } from 'next/headers';

// Simple auth - in production use proper hashing
const USERS = {
  'jackson_admin': 'getshitdone1'
};

const SESSION_COOKIE = 'task_tracker_session';
const SESSION_SECRET = 'bill-bot-task-tracker-secret-2026';

export async function validateCredentials(username: string, password: string): Promise<boolean> {
  return USERS[username as keyof typeof USERS] === password;
}

export async function createSession(username: string): Promise<string> {
  const token = Buffer.from(`${username}:${Date.now()}:${SESSION_SECRET}`).toString('base64');
  return token;
}

export async function getSession(): Promise<{ username: string } | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE);
  
  if (!session?.value) return null;
  
  try {
    const decoded = Buffer.from(session.value, 'base64').toString();
    const [username, , secret] = decoded.split(':');
    
    if (secret !== SESSION_SECRET) return null;
    if (!USERS[username as keyof typeof USERS]) return null;
    
    return { username };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7 // 1 week
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
