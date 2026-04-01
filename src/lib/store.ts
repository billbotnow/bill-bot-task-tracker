import { Task, TaskStore, Agent, BoardId } from './types';
import { notifyBillBot } from './notify';
import fs from 'fs';
import path from 'path';

const DATA_PATH = path.join(process.cwd(), 'data', 'tasks.json');

export function getStore(): TaskStore {
  try {
    const data = fs.readFileSync(DATA_PATH, 'utf-8');
    return JSON.parse(data);
  } catch {
    return {
      tasks: [],
      agents: [],
      lastUpdated: new Date().toISOString(),
      version: 1
    };
  }
}

export function saveStore(store: TaskStore): void {
  store.lastUpdated = new Date().toISOString();
  store.version += 1;
  fs.writeFileSync(DATA_PATH, JSON.stringify(store, null, 2));
}

export function getTasks(boardId?: BoardId): Task[] {
  const tasks = getStore().tasks;
  if (boardId) {
    return tasks.filter(t => t.boardId === boardId);
  }
  return tasks;
}

export function getTask(id: string): Task | undefined {
  return getStore().tasks.find(t => t.id === id);
}

export async function createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
  const store = getStore();
  const newTask: Task = {
    ...task,
    id: `task-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  store.tasks.push(newTask);
  saveStore(store);
  
  // Notify Bill Bot of new task
  await notifyBillBot({
    type: 'created',
    task: newTask,
    timestamp: new Date().toISOString()
  });
  
  return newTask;
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<Task | null> {
  const store = getStore();
  const index = store.tasks.findIndex(t => t.id === id);
  if (index === -1) return null;
  
  const previousTask = { ...store.tasks[index] };
  const previousStatus = previousTask.status;
  
  store.tasks[index] = {
    ...store.tasks[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  saveStore(store);
  
  const updatedTask = store.tasks[index];
  
  // Notify Bill Bot of update
  if (updates.status && updates.status !== previousStatus) {
    await notifyBillBot({
      type: 'status_changed',
      task: updatedTask,
      previousStatus,
      timestamp: new Date().toISOString()
    });
  } else {
    await notifyBillBot({
      type: 'updated',
      task: updatedTask,
      changes: updates,
      timestamp: new Date().toISOString()
    });
  }
  
  return updatedTask;
}

export async function deleteTask(id: string): Promise<Task | null> {
  const store = getStore();
  const index = store.tasks.findIndex(t => t.id === id);
  if (index === -1) return null;
  
  const deletedTask = store.tasks[index];
  store.tasks.splice(index, 1);
  saveStore(store);
  
  // Notify Bill Bot of deletion
  await notifyBillBot({
    type: 'deleted',
    task: deletedTask,
    timestamp: new Date().toISOString()
  });
  
  return deletedTask;
}

export function getAgents(): Agent[] {
  return getStore().agents;
}

export function updateAgent(id: string, updates: Partial<Agent>): Agent | null {
  const store = getStore();
  const index = store.agents.findIndex(a => a.id === id);
  if (index === -1) return null;
  
  store.agents[index] = {
    ...store.agents[index],
    ...updates,
    lastActive: new Date().toISOString()
  };
  saveStore(store);
  return store.agents[index];
}
