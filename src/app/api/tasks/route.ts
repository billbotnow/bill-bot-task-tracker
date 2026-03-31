import { NextRequest, NextResponse } from 'next/server';
import { getTasks, createTask } from '@/lib/store';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const tasks = getTasks();
  return NextResponse.json(tasks);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  try {
    const body = await request.json();
    const task = createTask({
      title: body.title || 'New Task',
      description: body.description || '',
      status: body.status || 'backlog',
      priority: body.priority || 'medium',
      assignedAgentId: body.assignedAgentId,
      assignedAgentName: body.assignedAgentName,
      subtasks: body.subtasks || [],
      dueDate: body.dueDate,
      tags: body.tags || [],
      notes: body.notes || ''
    });
    
    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error('Create task error:', error);
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}
