// Notification system to alert Bill Bot of task changes
import { Task, BOARDS } from './types';

const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;
const NOTIFICATION_CHANNEL_ID = '1468482820749004893'; // #dev-work channel

export type NotificationType = 'created' | 'updated' | 'deleted' | 'status_changed';

export interface TaskNotification {
  type: NotificationType;
  task: Task;
  changes?: Partial<Task>;
  previousStatus?: string;
  timestamp: string;
}

export async function notifyBillBot(notification: TaskNotification): Promise<void> {
  const board = BOARDS.find(b => b.id === notification.task.boardId);
  const boardName = board ? `${board.emoji} ${board.name}` : 'General';
  
  let message = '';
  
  switch (notification.type) {
    case 'created':
      message = `📝 **New Task Created**\n**Board:** ${boardName}\n**Title:** ${notification.task.title}\n**Priority:** ${notification.task.priority}\n**Status:** ${notification.task.status}`;
      if (notification.task.description) {
        message += `\n**Description:** ${notification.task.description.slice(0, 200)}${notification.task.description.length > 200 ? '...' : ''}`;
      }
      break;
      
    case 'updated':
      message = `✏️ **Task Updated**\n**Board:** ${boardName}\n**Title:** ${notification.task.title}`;
      if (notification.changes) {
        const changesList = Object.entries(notification.changes)
          .filter(([key]) => !['updatedAt', 'id'].includes(key))
          .map(([key, value]) => `• ${key}: ${JSON.stringify(value)}`)
          .join('\n');
        if (changesList) {
          message += `\n**Changes:**\n${changesList}`;
        }
      }
      break;
      
    case 'status_changed':
      message = `🔄 **Task Status Changed**\n**Board:** ${boardName}\n**Title:** ${notification.task.title}\n**From:** ${notification.previousStatus} → **To:** ${notification.task.status}`;
      break;
      
    case 'deleted':
      message = `🗑️ **Task Deleted**\n**Board:** ${boardName}\n**Title:** ${notification.task.title}`;
      break;
  }
  
  message += `\n\n_Adjust workflow as needed. Task ID: ${notification.task.id}_`;
  
  // Log the notification (will be picked up by OpenClaw)
  console.log(`[TASK_NOTIFICATION] ${JSON.stringify(notification)}`);
  
  // If Discord webhook is configured, send there too
  if (DISCORD_WEBHOOK_URL) {
    try {
      await fetch(DISCORD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: message,
          username: 'Task Tracker',
          avatar_url: 'https://em-content.zobj.net/source/twitter/376/robot_1f916.png'
        })
      });
    } catch (error) {
      console.error('Failed to send Discord notification:', error);
    }
  }
  
  // Store notification in a file for Bill Bot to check
  try {
    const fs = await import('fs');
    const path = await import('path');
    const notificationsPath = path.join(process.cwd(), 'data', 'notifications.json');
    
    let notifications: TaskNotification[] = [];
    try {
      const existing = fs.readFileSync(notificationsPath, 'utf-8');
      notifications = JSON.parse(existing);
    } catch {
      // File doesn't exist yet
    }
    
    notifications.push(notification);
    // Keep last 100 notifications
    if (notifications.length > 100) {
      notifications = notifications.slice(-100);
    }
    
    fs.writeFileSync(notificationsPath, JSON.stringify(notifications, null, 2));
  } catch (error) {
    console.error('Failed to store notification:', error);
  }
}
