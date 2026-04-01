// Task and Agent types for the tracker

export type TaskStatus = 'backlog' | 'assigned' | 'in-progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type BoardId = 'general' | 'land-flipping' | 'rei' | 'shwarma' | 'tenant-ops' | 'health';

export interface Board {
  id: BoardId;
  name: string;
  description: string;
  emoji: string;
  color: string;
}

export const BOARDS: Board[] = [
  { id: 'general', name: 'General', description: 'General tasks and projects', emoji: '📋', color: 'blue' },
  { id: 'land-flipping', name: 'Land Flipping', description: 'Land acquisition and sales', emoji: '🏞️', color: 'green' },
  { id: 'rei', name: 'REI', description: 'Real estate investments', emoji: '🏠', color: 'purple' },
  { id: 'shwarma', name: 'Shwarma', description: 'Shwarma business operations', emoji: '🥙', color: 'orange' },
  { id: 'tenant-ops', name: 'Tenant Ops', description: 'Tenant management operations', emoji: '🔑', color: 'yellow' },
  { id: 'health', name: 'Health', description: 'Health and wellness tasks', emoji: '💪', color: 'red' },
];

export const BOARD_IDS: BoardId[] = BOARDS.map(b => b.id);

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

export interface Agent {
  id: string;
  name: string;
  type: 'main' | 'sub-agent';
  status: 'idle' | 'working' | 'waiting';
  currentTaskId?: string;
  lastActive: string;
}

export interface Task {
  id: string;
  boardId: BoardId;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedAgentId?: string;
  assignedAgentName?: string;
  subtasks: SubTask[];
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  completedAt?: string;
  tags: string[];
  notes: string;
}

export interface TaskStore {
  tasks: Task[];
  agents: Agent[];
  lastUpdated: string;
  version: number;
}

export const STATUS_ORDER: TaskStatus[] = ['backlog', 'assigned', 'in-progress', 'review', 'done'];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  'backlog': 'Backlog',
  'assigned': 'Assigned',
  'in-progress': 'In Progress',
  'review': 'Review',
  'done': 'Done'
};

export const PRIORITY_COLORS: Record<TaskPriority, string> = {
  'low': 'bg-gray-500',
  'medium': 'bg-blue-500',
  'high': 'bg-orange-500',
  'urgent': 'bg-red-500'
};
