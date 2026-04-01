import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import fs from 'fs';
import path from 'path';

const NOTIFICATIONS_PATH = path.join(process.cwd(), 'data', 'notifications.json');

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const { searchParams } = new URL(request.url);
  const since = searchParams.get('since');
  const limit = parseInt(searchParams.get('limit') || '50');
  
  try {
    const data = fs.readFileSync(NOTIFICATIONS_PATH, 'utf-8');
    let notifications = JSON.parse(data);
    
    // Filter by timestamp if 'since' is provided
    if (since) {
      const sinceDate = new Date(since);
      notifications = notifications.filter((n: { timestamp: string }) => 
        new Date(n.timestamp) > sinceDate
      );
    }
    
    // Return most recent first, limited
    notifications = notifications.slice(-limit).reverse();
    
    return NextResponse.json({
      notifications,
      count: notifications.length
    });
  } catch {
    return NextResponse.json({ notifications: [], count: 0 });
  }
}

// Clear notifications (mark as read)
export async function DELETE(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const { searchParams } = new URL(request.url);
  const before = searchParams.get('before');
  
  try {
    if (before) {
      // Remove notifications older than the specified timestamp
      const data = fs.readFileSync(NOTIFICATIONS_PATH, 'utf-8');
      let notifications = JSON.parse(data);
      const beforeDate = new Date(before);
      notifications = notifications.filter((n: { timestamp: string }) => 
        new Date(n.timestamp) >= beforeDate
      );
      fs.writeFileSync(NOTIFICATIONS_PATH, JSON.stringify(notifications, null, 2));
    } else {
      // Clear all notifications
      fs.writeFileSync(NOTIFICATIONS_PATH, '[]');
    }
    
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to clear notifications' }, { status: 500 });
  }
}
