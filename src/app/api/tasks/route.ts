import { NextRequest, NextResponse } from 'next/server';
import { getTasks, createTask } from '@/lib/store';
import { getSession } from '@/lib/auth';
import { BoardId, BOARD_IDS } from '@/lib/types';

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const { searchParams } = new URL(request.url);
  const boardId = searchParams.get('board') as BoardId | null;
  
  // Validate board ID if provided
  if (boardId && !BOARD_IDS.includes(boardId)) {
    return NextResponse.json({ error: 'Invalid board ID' }, { status: 400 });
  }
  
  const tasks = getTasks(boardId || undefined);
  return NextResponse.json(tasks);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  try {
    const body = await request.json();
    
    // Validate board ID
    const boardId = body.boardId || 'general';
    if (!BOARD_IDS.includes(boardId)) {
      return NextResponse.json({ error: 'Invalid board ID' }, { status: 400 });
    }
    
    const task = await createTask({
      boardId,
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
